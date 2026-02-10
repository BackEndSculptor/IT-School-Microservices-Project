import { AccountChangedCourse } from '@school/contracts';
import { IDomainEvent, IUser, IUserCourses, PurchaseState, UserRole } from '@school/interfaces';
import { compare, genSalt, hash } from 'bcryptjs';
/**
 * UserEntity — это объект доменной логики для работы с пользователем.
 *
 * Основная цель класса:
 * 1. Инкапсулировать бизнес-логику, связанную с пользователем:
 *    - управление курсами (добавление, изменение статуса, удаление),
 *    - генерация событий (Domain Events) при изменении данных,
 *    - хэширование и проверка пароля,
 *    - обновление публичного профиля.
 *
 * 2. Обеспечить безопасную работу с данными без прямого взаимодействия с MongoDB:
 *    - данные можно получать из модели Mongoose, оборачивать в Entity и работать через методы,
 *    - затем изменения можно сохранять обратно через репозиторий/Model.
 *
 * 3. Повысить тестируемость и читаемость:
 *    - логику легко тестировать отдельно от базы,
 *    - предотвращает дублирование кода по работе с курсами и паролями.
 */

export class UserEntity implements IUser {
	_id?: string;
	displayName?: string;
	email: string;
	passwordHash: string;
	role: UserRole;
	courses?: IUserCourses[];
	events: IDomainEvent[] = [];

	constructor(user: IUser) {
		this._id = user._id;
		this.passwordHash = user.passwordHash;
		this.displayName = user.displayName;
		this.email = user.email;
		this.role = user.role;
		this.courses = user.courses;
	}

	public setCourseStatus(courseId: string, state: PurchaseState) {
		const exist = this.courses.find(c => c.courseId === courseId);
		if (!exist) {
			this.courses.push({
				courseId,
				purchaseState: state
			});
			return this;
		}
		if (state === PurchaseState.Cenceled) {
			this.courses = this.courses.filter(c => c.courseId !== courseId);
			return this;
		}
		this.courses = this.courses.map(c => {
			if (c.courseId === courseId) {
				c.purchaseState = state;
				return c;
			}
			return c;
		});
		this.events.push({
			topic: AccountChangedCourse.topic,
			data: { courseId, userId: this._id, state }
		});
		return this;
	}

	public getCourseState(courseId: string): PurchaseState {
		return this.courses.find(c => c.courseId === courseId)?.purchaseState ?? PurchaseState.Started;
	}

	public getPublicProfile() {
		return {
			email: this.email,
			role: this.role,
			displayName: this.displayName
		}
	}

	public async setPassword(password: string) {
		const salt = await genSalt(10);
		this.passwordHash = await hash(password, salt);
		return this;
	}

	public validatePassword(password: string) {
		return compare(password, this.passwordHash);
	}

	public updateProfile(displayName: string) {
		this.displayName = displayName;
		return this;
	}
}
