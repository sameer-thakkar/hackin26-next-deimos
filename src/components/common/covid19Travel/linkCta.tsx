import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Chevron } from 'Assets/commonSvgs';

const Anchor = styled.a`
	font-family: Graphik;
	font-weight: 500;
	font-size: 16px;
	line-height: 24px;
	align-self: center;
	justify-self: flex-end;
	color: #8000ff;
`;

const Icon = styled.span`
	svg {
		height: 6px;
		display: inline;
		margin-top: -3px;
		path {
			stroke: #8000ff;
		}
	}
`;

const LinkCTA = ({ href, text }: any) => {
	return (
		<Anchor href={href} target='_blank' rel='noopener noreferrer'>
			{text}
			<Icon>
				<Chevron orientation='right' />
			</Icon>
		</Anchor>
	);
};

export default LinkCTA;
