import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { HeartSvg } from 'Assets/svg/heart';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PeopleChoiceSection = styled.div`
	position: absolute;
	display: flex;
	height: 1.375rem;
	padding: 0.25rem 0.375rem;
	box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.125rem;
	background-color: ${colors.WHITE};
	top: 0.5rem;
	left: 0.5rem;
	z-index: 99;
	justify-content: center;
	align-items: center;
	svg {
		width: 0.75rem;
		height: 0.75rem;
		margin-right: 0.25rem;
	}
	.text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		color: ${colors.GREY['44']};
	}
`;

const PeopleChoiceRibbon = () => (
	<PeopleChoiceSection>
		<HeartSvg />
		<LSpan className={'text'}>{strings.BOOSTERS.PEOPLE_CHOICE}</LSpan>
	</PeopleChoiceSection>
);

export default PeopleChoiceRibbon;
