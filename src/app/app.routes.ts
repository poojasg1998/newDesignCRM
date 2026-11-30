import { Routes } from '@angular/router';
import { authGuard, superGuard } from './core/auth.guard';
import { ROUTE_PERMS } from './core/permissions';

/** Screens that show the bottom tab bar live under the shell. Everything else is a pushed page. */
const appRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./shared/tabs-shell.component').then(m => m.TabsShellComponent),
    children: [
  { path: 'home', loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage) },
  { path: 'leads', loadComponent: () => import('./pages/leads/leads.page').then(m => m.LeadsPage) },
  { path: 'followups', loadComponent: () => import('./pages/followups/followups.page').then(m => m.FollowupsPage) },
  { path: 'visits', loadComponent: () => import('./pages/visits/visits.page').then(m => m.VisitsPage) },
  { path: 'more', loadComponent: () => import('./pages/more/more.page').then(m => m.MorePage) },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: 'lead', loadComponent: () => import('./pages/lead/lead.page').then(m => m.LeadPage) },
  { path: 'addlead', loadComponent: () => import('./pages/addlead/addlead.page').then(m => m.AddleadPage) },
  { path: 'calls', loadComponent: () => import('./pages/calls/calls.page').then(m => m.CallsPage) },
  { path: 'deals', loadComponent: () => import('./pages/deals/deals.page').then(m => m.DealsPage) },
  { path: 'deal', loadComponent: () => import('./pages/deal/deal.page').then(m => m.DealPage) },
  { path: 'contacts', loadComponent: () => import('./pages/contacts/contacts.page').then(m => m.ContactsPage) },
  { path: 'properties', loadComponent: () => import('./pages/properties/properties.page').then(m => m.PropertiesPage) },
  { path: 'whatsapp', loadComponent: () => import('./pages/whatsapp/whatsapp.page').then(m => m.WhatsappPage) },
  { path: 'chat', loadComponent: () => import('./pages/chat/chat.page').then(m => m.ChatPage) },
  { path: 'tasks', loadComponent: () => import('./pages/tasks/tasks.page').then(m => m.TasksPage) },
  { path: 'reports', loadComponent: () => import('./pages/reports/reports.page').then(m => m.ReportsPage) },
  { path: 'team', loadComponent: () => import('./pages/team/team.page').then(m => m.TeamPage) },
  { path: 'automation', loadComponent: () => import('./pages/automation/automation.page').then(m => m.AutomationPage) },
  { path: 'documents', loadComponent: () => import('./pages/documents/documents.page').then(m => m.DocumentsPage) },
  { path: 'settings', loadComponent: () => import('./pages/settings/settings.page').then(m => m.SettingsPage) },
  { path: 'help', loadComponent: () => import('./pages/help/help.page').then(m => m.HelpPage) },
  { path: 'daysummary', loadComponent: () => import('./pages/daysummary/daysummary.page').then(m => m.DaysummaryPage) },
  { path: 'planner', loadComponent: () => import('./pages/planner/planner.page').then(m => m.PlannerPage) },
  { path: 'inventory', loadComponent: () => import('./pages/inventory/inventory.page').then(m => m.InventoryPage) },
  { path: 'assistant', loadComponent: () => import('./pages/assistant/assistant.page').then(m => m.AssistantPage) },
  { path: 'callsby', loadComponent: () => import('./pages/callsby/callsby.page').then(m => m.CallsbyPage) },
  { path: 'logs', loadComponent: () => import('./pages/logs/logs.page').then(m => m.LogsPage) },
  { path: 'messages', loadComponent: () => import('./pages/messages/messages.page').then(m => m.MessagesPage) },
  { path: '**', redirectTo: 'home' },
];

/** Everything except /login needs a signed-in user. */
export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
  { path: 'superadmin', canActivate: [superGuard], loadComponent: () => import('./pages/superadmin/superadmin.page').then(m => m.SuperadminPage) },
  ...appRoutes.map(r => (r.path === '**' ? { path: '**', redirectTo: 'home' } : { ...r, canActivate: [authGuard], data: ROUTE_PERMS[r.path ?? ''] ? { perm: ROUTE_PERMS[r.path ?? ''] } : undefined })),
];
