import React from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { TableOutline } from 'Components/desktop/operatingHoursTable';

import { useAppSelector } from 'Hooks/useAppSelector';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../conditional';

import type { TTimingsPanelProps } from './types';

const DwebOperatingHoursTable = dynamic(
	/* webpackChunkName: 'DwebOperatingHoursTable' */ () =>
		import('Components/desktop/operatingHoursTable'),
);
const MwebOperatingHoursTable = dynamic(
	/* webpackChunkName: 'MwebOperatingHoursTable' */ () =>
		import('Components/mobile/operatingHoursTable'),
);

const StyledPanelContainer = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 16px;
	.panel-description * {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		color: ${colors.GREY_DS.G2};
		margin-top: 16px;
	}
	.panel-description ul {
		list-style-type: square;
		margin-inline-start: 16px;
		li {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
			color: ${colors.GREY_DS.G2};
			&::marker {
				color: ${colors.GREY_DS.G2};
				font-size: 10px;
				margin-top: 2px;
			}
		}
	}
`;
const StyledTableContainer = styled.div`
	display: flex;
	width: 100%;
	${TableOutline} {
		margin-bottom: 0px;
	}
`;

const TimingsPanel = ({ data, description }: TTimingsPanelProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const lang = useAppSelector(state => getCurrentLanguageCode(state));
	return (
		<StyledPanelContainer>
			<StyledTableContainer>
				<Conditional if={data?.operatingSchedules?.length}>
					{data?.operatingSchedules?.length &&
						(isDesktop ? (
							<DwebOperatingHoursTable data={data} lang={lang} />
						) : (
							<MwebOperatingHoursTable data={data} lang={lang} />
						))}
				</Conditional>
			</StyledTableContainer>
			<Conditional if={description}>
				{description && (
					<p
						className='panel-description'
						dangerouslySetInnerHTML={{ __html: description }}
					/>
				)}
			</Conditional>
		</StyledPanelContainer>
	);
};

export default TimingsPanel;
