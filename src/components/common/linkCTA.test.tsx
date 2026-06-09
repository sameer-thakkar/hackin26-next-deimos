import { render, screen } from '@testing-library/react';

import LinkCTA from 'Components/common/linkCTA';

describe('LinkCTA', () => {
	it('uses the pretty URL when provided with a Next route href', () => {
		render(
			<LinkCTA
				as='anchor'
				href='/[lang]/subcategory/[id]/?id=1002&lang=it&cityId=6'
				nextAs='/it/musei-dubai-sc-1002~6/'
				text='Musei | Dubai'
			/>,
		);

		expect(
			screen.getByRole('link', { name: 'Musei | Dubai' }),
		).toHaveAttribute('href', '/it/musei-dubai-sc-1002~6');
	});
});
