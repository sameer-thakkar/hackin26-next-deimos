import React from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import { TimingsPanel } from '@headout/espeon/components/PoiComponents/PlanYourVisitSection';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import type { TTimingsPanelWrapperProps } from './types';

const DwebOperatingHoursTable = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DwebOperatingHoursTable' */ 'Components/desktop/operatingHoursTable'
		),
);
const MwebOperatingHoursTable = dynamic(
	() =>
		import(
			/* webpackChunkName: 'MwebOperatingHoursTable' */ 'Components/mobile/operatingHoursTable'
		),
);

export const TimingsPanelWrapper = ({
	data,
	description,
}: TTimingsPanelWrapperProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const lang = useSelector(state => getCurrentLanguageCode(state));

	return (
		<TimingsPanel description={description}>
			<Conditional if={!!data?.operatingSchedules?.length}>
				<RenderOneOf
					positionalConditions={[
						isDesktop && !!data,
						!isDesktop && !!data,
					]}
					noDefault
				>
					<DwebOperatingHoursTable data={data!} lang={lang} />
					<MwebOperatingHoursTable data={data!} lang={lang} />
				</RenderOneOf>
			</Conditional>
		</TimingsPanel>
	);
};
