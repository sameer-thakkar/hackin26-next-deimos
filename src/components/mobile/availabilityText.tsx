import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { BoltIconSvg } from 'Assets/svg/mobile/bookingPage';

import { AVAILABILITY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Const */
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from '../common/conditional';
/* Comp */
import LSpan from '../common/localizedTags/localizedSpan';

const Booster = styled.div`
	display: grid;
	grid-template-columns: 0.875rem auto;
	grid-column-gap: 0.5rem;
	align-items: center;
	svg {
		height: 0.875rem;
		width: 0.875rem;
	}
	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;

type Props = {
	availability?: string;
	remaining?: number;
	isSeatmapFlow?: boolean;
};

class AvailabilityText extends React.PureComponent<Props> {
	constructor(props: Props) {
		super(props);
	}

	render() {
		const { availability, remaining, isSeatmapFlow } = this.props;

		if (
			availability === AVAILABILITY_TYPE.LIMITED &&
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			remaining < 10 &&
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			remaining > 0
		) {
			return (
				<Booster>
					<BoltIconSvg />
					<LSpan className='availability info-text block'>
						<Conditional if={isSeatmapFlow}>
							{strings.VPVI_SELLING_FAST}
						</Conditional>

						<Conditional if={!isSeatmapFlow}>
							{remaining === 1
								? strings.VPVI_TICKET_LEFT
								: strings.formatString(
										strings.VPVI_TICKETS_LEFT,
										remaining,
								  )}
						</Conditional>
					</LSpan>
				</Booster>
			);
		}
		return null;
	}
}

export default AvailabilityText;
