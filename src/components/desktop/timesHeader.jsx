import React from 'react';
import PropTypes from 'prop-types';
import NoTailArrow from '../common/noTailArrow';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class TimesHeader extends React.Component {
	static propTypes = {
		pricing: PropTypes.object.isRequired,
		clickedTourId: PropTypes.number,
		onRemoveClickedTour: PropTypes.func,
	};
	getTimesHeader = () => {
		const { clickedTourId, pricing, onRemoveClickedTour } = this.props;
		const { seatingChartUpload } = pricing;
		if (seatingChartUpload && clickedTourId) {
			return (
				<div
					className='times-header-back'
					onClick={onRemoveClickedTour}
				>
					<NoTailArrow />
					<div className='back-text'>
						<LSpan>{strings.CMN_BACK}</LSpan>
					</div>
				</div>
			);
		} else if (!seatingChartUpload) {
			return <LSpan>{strings.VPTP_CHOOSE_ONE_OF_THE_BELOW}</LSpan>;
		}
		return null;
	};

	render() {
		const timesHeader = this.getTimesHeader();

		return timesHeader ? (
			<div className='times-header-wrapper'>
				<div className='times-header'>{timesHeader}</div>
			</div>
		) : null;
	}
}

export default TimesHeader;
