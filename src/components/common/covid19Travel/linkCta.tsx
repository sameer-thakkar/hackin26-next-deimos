import React from 'react';
import styled from 'styled-components';
import { CHEVRON } from 'Assets/commonSvgs';

const Anchor = styled.a`
	font-family: Graphik;
	font-weight: 500;
	font-size: 16px;
	line-height: 24px;
	align-self: center;
	justify-self: flex-end;
	color: #ec1943;
`;

const Icon = styled.span`
	svg {
		height: 6px;
		display: inline;
		margin-top: -3px;
		path {
			stroke: #ec1943;
		}
	}
`;

const LinkCTA = ({ href, text }) => {
	return (
		<Anchor href={href} target='_blank' rel='noopener noreferrer'>
			{text}
			<Icon>
				<CHEVRON orientation='right' />
			</Icon>
		</Anchor>
	);
};

export default LinkCTA;
