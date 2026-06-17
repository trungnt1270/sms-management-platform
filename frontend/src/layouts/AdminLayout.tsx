import { BarChart3, Megaphone, MessageSquareText, Settings, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/quick-send', label: 'Quick Send', icon: MessageSquareText },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  return (
    <div className="wrapper">
      <nav className="main-header navbar navbar-expand navbar-white navbar-light">
        <ul className="navbar-nav">
          <li className="nav-item">
            <span className="nav-link font-weight-semibold">SMS Management Platform</span>
          </li>
        </ul>
        <ul className="navbar-nav ml-auto">
          <li className="nav-item">
            <NavLink className="nav-link" to="/login">
              Sign out
            </NavLink>
          </li>
        </ul>
      </nav>

      <aside className="main-sidebar sidebar-dark-primary elevation-4">
        <NavLink to="/" className="brand-link">
          <span className="brand-text font-weight-light">Enterprise SMS</span>
        </NavLink>
        <div className="sidebar">
          <nav className="mt-2">
            <ul className="nav nav-pills nav-sidebar flex-column" role="menu">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li className="nav-item" key={item.to}>
                    <NavLink to={item.to} end={item.to === '/'} className="nav-link">
                      <Icon size={18} className="nav-icon" />
                      <p>{item.label}</p>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>

      <main className="content-wrapper">
        <section className="content-header">
          <div className="container-fluid">
            <Outlet />
          </div>
        </section>
      </main>
    </div>
  );
}
