/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { strings } from 'Constants/strings';

/* Assets */
import { ChevronRightSvg } from 'Assets/svg/feedPage';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const ViewAllText = styled.span`
	&.view-all-link-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)};
	}
`;

const ViewAllLink = ({ to, target, href, text }) => (
	<Link prefetch={false} href={href} as={to}>
		<a className='view-all-link' rel='noopener noreferrer' target={target}>
			<div className='view-all-link-container'>
				<ViewAllText className='view-all-link-text'>
					{text || strings.CMN_SEE_ALL}
				</ViewAllText>
				<ChevronRightSvg />
			</div>
		</a>
	</Link>
);

ViewAllLink.propTypes = {
	to: PropTypes.string,
	target: PropTypes.string,
	href: PropTypes.string,
	text: PropTypes.string,
};

ViewAllLink.defaultProps = {
	target: '_blank',
};

export default ViewAllLink;
