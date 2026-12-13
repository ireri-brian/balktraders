import React from 'react';
import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';

import RouteWithSubroutes from '../route-with-subroutes';

const MockComponent = () => <div data-testid='route-content'>Trade page</div>;
const Mock404 = () => <div data-testid='page-404'>Page 404</div>;

describe('RouteWithSubroutes', () => {
    afterEach(() => {
        window.history.replaceState({}, '', '/');
    });

    it('matches against the router pathname when mounted under a basename', () => {
        window.history.replaceState({}, '', '/manual-trader/');

        render(
            <MemoryRouter initialEntries={['/']}>
                <RouteWithSubroutes
                    component={MockComponent}
                    exact
                    path='/'
                    routes={[]}
                    to=''
                    language='EN'
                    Component404={Mock404}
                    should_redirect_login
                />
            </MemoryRouter>
        );

        expect(screen.getByTestId('route-content')).toBeInTheDocument();
        expect(screen.queryByTestId('page-404')).not.toBeInTheDocument();
    });
});
