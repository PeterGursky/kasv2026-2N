import { computed, inject, Injectable, signal } from '@angular/core';
import { User } from '../entities/user';
import { catchError, defaultIfEmpty, EMPTY, map, Observable, of, tap } from 'rxjs';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Auth } from '../entities/auth';
import { MessageService } from './message-service';
import { Router } from '@angular/router';
import { Group } from '../entities/group';
import { environment } from '../environments/environment';

export const DEFAULT_NAVIGATE_AFTER_LOGIN = "/users";
@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private router = inject(Router);
  public navigateAfterLogin = DEFAULT_NAVIGATE_AFTER_LOGIN;
  public loggedUserName = signal<string>(this.userName);
  public loggedIn = computed(() => this.loggedUserName() ? true : false);

  private serverUrl = environment.restServerUrl;
  private users: User[] = [
    new User('AdamService', 'adam@adam.sk'),
    new User('EvaService', 'eva@eden.sk',2)
  ];
  // private token = '';
  private get token(): string {
    return localStorage.getItem('filmsToken') || '';
  }

  private set token(value: string) {
    if (value) {
      localStorage.setItem('filmsToken', value);
    } else {
      localStorage.removeItem('filmsToken');
    }
  }

  private get userName(): string {
    return localStorage.getItem('filmsUserName') || '';
  }

  private set userName(value: string) {
    this.loggedUserName.set(value);
    if (value) {
      localStorage.setItem('filmsUserName', value);
    } else {
      localStorage.removeItem('filmsUserName');
    }
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  getUsersSynch(): User[] {
    return this.users;
  }
  getLocalUsers():Observable<User[]> {
    return of(this.users);
  }
  getUsers(): Observable<User[]> {
    const url = this.token ? this.serverUrl + 'users/' + this.token
                           : this.serverUrl + 'users';
    return this.http.get<User[]>(url).pipe(
      tap(jsonUsers => console.log('received users', jsonUsers)),
      map(jsonUsers => jsonUsers.map(jsonUser => User.clone(jsonUser))),
      catchError(err => this.processHttpError(err))
    );
  }
  getUser(id: number):Observable<User> {
    return this.http.get<User>(`${this.serverUrl}user/${id}/${this.token}`).pipe(
      map(jsonUser => User.clone(jsonUser)),
      catchError(err => this.processHttpError(err))
    )
  }
  saveUser(user: User): Observable<User> {
    return this.http.post<User>(`${this.serverUrl}users/${this.token}`, user).pipe(
      map(jsonUser => User.clone(jsonUser)),
      tap(savedUser => this.messageService.successMessage("User " + savedUser.name +" was saved.")),
      catchError(err => this.processHttpError(err))
    )
  }
  getGroups():Observable<Group[]> {
    return this.http.get<Group[]>(this.serverUrl + 'groups').pipe(
      map(jsonGroups => jsonGroups.map(jg => Group.clone(jg))),
      catchError(err => this.processHttpError(err))
    );;
  }
  getGroup(id: number):Observable<Group> {
    return this.http.get<Group>(this.serverUrl + 'group/' + id).pipe(
      map(jsonGroup => Group.clone(jsonGroup)),
      catchError(err => this.processHttpError(err))
    );
  }
  saveGroup(group: Group): Observable<Group> {
    return this.http.post<Group>(`${this.serverUrl}groups/${this.token}`, group).pipe(
      map(jsonGroup => Group.clone(jsonGroup)),
      tap(savedGroup => this.messageService.successMessage("Group " + savedGroup.name +" was saved.")),
      catchError(err => this.processHttpError(err))
    )
  }
  register(user: User): Observable<User> {
    return this.http.post<User>(this.serverUrl + 'register', user).pipe(
      tap(registeredUser => this.messageService.successMessage(`User ${registeredUser.name} was registered successfully. You can log in now.`)),
      catchError(err=>this.processHttpError(err))
    );
  }
  userConficts(user: User): Observable<string[]> {
    return this.http.post<string[]>(this.serverUrl + 'user-conflicts', user).pipe(
      catchError(err=>this.processHttpError(err))
    )
  }
  login(auth: Auth):Observable<boolean> {
    return this.http.post(this.serverUrl + 'login', auth, {responseType: 'text'}).pipe(
      map(token => {
        this.token = token;
        this.userName = auth.name;
        this.messageService.successMessage('Login was successful');
        return true;
      }),
      catchError(err => this.processHttpError(err))
    )
  }
  logout():Observable<boolean> {
    this.navigateAfterLogin = DEFAULT_NAVIGATE_AFTER_LOGIN;
    return this.http.get(`${this.serverUrl}logout/${this.token}`).pipe(
      map(() => {
        this.token = '';
        this.userName = '';
        return true;
      }),
      catchError(err => {
        if (err instanceof HttpErrorResponse) {
          if (err.status === 0) {
            this.token = '';
            this.userName = '';
            return of(true);
          }
        }
        return this.processHttpError(err);
      })
    )
  }
  deleteUser(userId: number):Observable<boolean> {
    return this.http.delete(`${this.serverUrl}user/${userId}/${this.token}`).pipe(
      map(() => {
        this.messageService.successMessage("User with id " + userId + " was deleted successfully");
        return true;
      }),
      catchError(err => this.processHttpError(err)),
      defaultIfEmpty(false)
    );
  }

  private processHttpError(error: any): Observable<never> {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        this.messageService.errorMessage('Films server is not available');
      }
      if (error.status >= 500) {
        this.messageService.errorMessage('Films server has serious problems. Please, contanct administrator.');
      }
      if (error.status === 401 && error.error.errorMessage === 'unknown token') {
        this.navigateAfterLogin = this.router.url;
        this.token = '';
        this.userName = '';
        this.messageService.errorMessage('Session was ended, please log in again.');
        this.router.navigateByUrl('/login');
        return EMPTY;
      }
      if (error.status >= 400 && error.status < 500) {
        const body = error.error;
        const message = body.errorMessage 
                          ? body.errorMessage 
                          : JSON.parse(body).errorMessage;
        this.messageService.errorMessage(message);
      }
      return EMPTY;
    }
    console.error('Unexpected error: ', error);
    return EMPTY;
  }
}
