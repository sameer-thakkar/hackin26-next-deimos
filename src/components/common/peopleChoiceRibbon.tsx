
import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { HeartSvg } from 'Assets/svg/heart';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const PeopleChoiceSection = styled.div`
	position: absolute;
	display: flex;
	height: 2.2em;
	padding: 0.4em 0.6em;
	box-shadow: 0 0 1px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.1);
	border-radius: 0.2em;
	background-color: ${colors.WHITE};
	top: 0.8em;
	left: 0.8em;
	z-index: 99;
	justify-content: center;
	align-items: center;
	svg {
		width: 1.2em;
		height: 1.2em;
		margin-right: 0.4em;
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
