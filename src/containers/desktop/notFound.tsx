import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Footer from 'Containers/common/footer';
import NotFoundHero from 'Containers/common/notFound';

export const PageWrapper = styled.div`
	margin-top: 6rem;
	padding-bottom: 3.125rem;
`;

const NotFoundElements = () => (
	<>
		<NotFoundHero />
		<Footer />
	</>
);

export default NotFoundElements;
