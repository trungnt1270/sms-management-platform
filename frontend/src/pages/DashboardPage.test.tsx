import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { DashboardPage } from './DashboardPage';

describe('DashboardPage', () => {
  it('renders core SMS widgets', () => {
    const html = renderToString(<DashboardPage />);

    expect(html).toContain('SMS Sent Today');
    expect(html).toContain('Delivery Rate');
  });
});
