import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavController } from '@ionic/angular';
import { AuthService, LoginError } from '../../core/auth.service';

/** Sign in with the static demo accounts (admin / executive). Each opens its own view of the app. */
@Component({
  selector: 'page-login',
  standalone: true,
  imports: [FormsModule],
  host: { class: 'ion-page' },
  styles: [`
    .lg-hero{background:linear-gradient(160deg,#0E1E3D 0%,#16294F 70%,#1D3A73 100%);color:#fff;padding:calc(36px + env(safe-area-inset-top)) 24px 64px;position:relative;overflow:hidden;text-align:center}
    .lg-hero::after{content:"";position:absolute;right:-70px;top:-60px;width:240px;height:240px;border-radius:50%;background:radial-gradient(circle,rgba(37,99,235,.5),transparent 70%)}
    .lg-hero>*{position:relative;z-index:1}
    .lg-logo{width:60px;height:60px;border-radius:18px;background:var(--blue);display:inline-grid;place-items:center;font-size:32px;box-shadow:0 10px 24px rgba(37,99,235,.45)}
    .lg-hero h1{font-size:24px;font-weight:700;margin-top:14px;letter-spacing:-.01em}
    .lg-hero p{color:#9FB0CF;font-size:13px;margin-top:4px}
    .lg-card{margin:-40px 16px 0;position:relative;z-index:2;padding:16px}
    .lg-card h2{font-size:17px;font-weight:700;margin:0 0 2px}
    .lg-card .sub{color:var(--ink2);font-size:12.5px;margin-bottom:14px;line-height:1.5}
    .lg-card input{border:0;outline:0;background:transparent;font:inherit;color:var(--ink);flex:1;min-width:0;height:100%}
    .lg-card input::placeholder{color:var(--ink3)}
    .demo{margin:14px 16px 0}
    .demo .grp{margin-top:0}
    .demo .row{cursor:pointer}
    .lg-foot{text-align:center;color:var(--ink3);font-size:11.5px;padding:18px 16px;display:flex;gap:6px;align-items:center;justify-content:center}
  `],
  template: `<div class="sc-page">
    <main class="view">
      <div class="lg-hero">
        <span class="lg-logo"><i class="ti ti-home-2"></i></span>
        <h1>SiteCRM</h1>
        <p>Sign in to manage leads, visits and deals</p>
      </div>

      <div class="cd lg-card">
        <h2>Welcome back</h2>
        <p class="sub">Use your username and password.</p>
        <div class="lbl" style="margin-top:0">Username</div>
        <div class="inp"><i class="ti ti-user"></i><input type="text" placeholder="Username" [ngModel]="user()" (ngModelChange)="user.set($event)" name="username" autocomplete="username" autocapitalize="none" (keyup.enter)="signIn()" /></div>
        <div class="lbl">Password</div>
        <div class="inp"><i class="ti ti-lock"></i><input [type]="show() ? 'text' : 'password'" placeholder="Password" [ngModel]="pwd()" (ngModelChange)="pwd.set($event)" (keyup.enter)="signIn()" name="password" autocomplete="current-password" />
          <a (click)="show.set(!show())" style="display:grid;place-items:center"><i class="ti" [class.ti-eye]="show()" [class.ti-eye-off]="!show()"></i></a></div>
        @if (error()) { <div class="alrt" style="margin-top:12px"><i class="ti ti-alert-circle"></i><span>{{ error() }}</span></div> }
        <a class="btn pri blk" style="margin-top:16px" (click)="signIn()"><i class="ti ti-login"></i>Sign in</a>
      </div>

      <div class="demo">
        <div class="grp">Demo accounts · tap to fill</div>
        <div class="cd">
          @for (a of accounts; track a.username) {
            <div class="row" (click)="fill(a.username, a.password)">
              <span class="it sm" [style.background]="a.bg" [style.color]="a.fg"><i class="ti ti-{{ a.icon }}"></i></span>
              <div class="tx"><b>{{ a.title }}</b><small>{{ a.username }} / {{ a.password }} · {{ a.sub }}</small></div>
              <i class="ti ti-chevron-right"></i>
            </div>
          }
        </div>
      </div>

      <div class="lg-foot"><i class="ti ti-lock"></i>Demo build with sample data</div>
    </main>
  </div>`,
})
export class LoginPage {
  private auth = inject(AuthService);
  private nav = inject(NavController);
  accounts = [
    { username: 'superadmin', password: 'Super@123', title: 'Super admin', sub: 'Creates admins and sets their features', icon: 'crown', bg: '#F4F3FF', fg: '#5925DC' },
    { username: 'admin', password: 'Admin@123', title: 'Admin', sub: 'Team leader view', icon: 'shield-check', bg: '#EEF4FF', fg: '#2563EB' },
    { username: 'executive', password: 'Exec@123', title: 'Sales executive', sub: 'Executive view', icon: 'user', bg: '#ECFDF3', fg: '#067647' },
  ];

  user = signal('');
  pwd = signal('');
  show = signal(false);
  error = signal('');

  fill(u: string, p: string) { this.user.set(u); this.pwd.set(p); this.error.set(''); }

  signIn() {
    if (!this.user().trim() || !this.pwd()) { this.error.set('Enter your username and password.'); return; }
    try {
      const to = this.auth.signIn(this.user(), this.pwd());
      this.nav.navigateRoot(to);
    } catch (e) {
      this.error.set(e instanceof LoginError ? e.message : 'Something went wrong. Please try again.');
    }
  }
}
