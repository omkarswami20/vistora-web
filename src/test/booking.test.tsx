import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { fakeApi, member, type Routes } from './fakeApi';
import { renderApp, resetStore, signIn } from './renderApp';

const property = {
  id: 7,
  title: 'Lake cottage',
  location: 'Udaipur',
  price_per_night: '2000.00',
  max_guests: 4,
  images: [],
  amenities: [],
  description: 'Quiet.',
  host_name: 'Ravi',
  rating: null,
  review_count: 0,
  reviews: [],
  booked: [{ check_in: '2099-03-10', check_out: '2099-03-12' }],
};

const routes: Routes = {
  'GET /properties/7': { body: { property } },
  'GET /properties/my-properties': { body: { count: 0, properties: [] } },
  'GET /auth/me': { body: { user: member } },
  'POST /bookings': { status: 201, body: { booking: { id: 1 } } },
};

async function chooseDates(checkIn: string, checkOut: string) {
  fireEvent.change(await screen.findByLabelText('Check in'), { target: { value: checkIn } });
  fireEvent.change(screen.getByLabelText('Check out'), { target: { value: checkOut } });
}

describe('booking a stay', () => {
  beforeEach(resetStore);

  it('shows the total and sends the request', async () => {
    const api = fakeApi(routes);
    signIn();
    const { user } = renderApp('/properties/7');

    await chooseDates('2099-04-01', '2099-04-04');
    await user.selectOptions(screen.getByLabelText('People'), '2');
    expect(screen.getByText('Total').nextSibling).toHaveTextContent('₹6,000');
    await user.click(screen.getByRole('button', { name: 'Request to book' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Request sent');
    expect(api.to('/bookings')[0]).toMatchObject({
      method: 'POST',
      token: 'access-1',
      body: { property_id: 7, check_in: '2099-04-01', check_out: '2099-04-04', guests: 2 },
    });
  });

  it('blocks dates that are already booked', async () => {
    fakeApi(routes);
    signIn();
    renderApp('/properties/7');

    await chooseDates('2099-03-11', '2099-03-13');

    expect(screen.getByRole('alert')).toHaveTextContent('already booked');
    expect(screen.getByRole('button', { name: 'Request to book' })).toBeDisabled();
  });

  it('shows why the server refused', async () => {
    fakeApi({ ...routes, 'POST /bookings': { status: 409, body: { message: 'Dates just taken' } } });
    signIn();
    const { user } = renderApp('/properties/7');

    await chooseDates('2099-04-01', '2099-04-02');
    await user.click(screen.getByRole('button', { name: 'Request to book' }));

    expect(await screen.findByText('Dates just taken')).toBeInTheDocument();
  });

  it('asks a visitor to log in first', async () => {
    const api = fakeApi(routes);
    renderApp('/properties/7');

    expect(await screen.findByRole('link', { name: 'Log in to book' })).toBeInTheDocument();
    expect(api.to('/auth/refresh')).toHaveLength(0);
  });
});
