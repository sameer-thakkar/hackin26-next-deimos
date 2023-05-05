import React from 'react';
import Link from 'next/link';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import { ChevronRightSvgNew } from 'Assets/svg/feedPage';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ViewAllLinkContainer = styled.div`
	svg {
		width: 1.2rem;
		height: 1.2rem;
		margin-left: 0.4rem;
	}

	&:hover {
		span {
			text-decoration: underline;
		}
	}
`;

const ViewAllText = styled.span`
	&.view-all-link-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

type OwnProps = {
	to?: string;
	target?: string;
	href?: string;
	text?: string;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof ViewAllLink.defaultProps;

// @ts-expect-error TS(7022): 'ViewAllLink' implicitly has type 'any' because it... Remove this comment to see the full error message
const ViewAllLink = ({ to, target, text }: Props) => (
	<Link prefetch={false} href={to}>
		<a
			className='view-all-link'
			rel='noopener noreferrer'
			target={target ?? to}
		>
			<ViewAllLinkContainer className='view-all-link-container'>
				<ViewAllText className='view-all-link-text'>
					{text || strings.CMN_SEE_ALL}
				</ViewAllText>
				<ChevronRightSvgNew />
			</ViewAllLinkContainer>
		</a>
	</Link>
);

ViewAllLink.defaultProps = {
	target: '_blank',
};

export default ViewAllLink;
