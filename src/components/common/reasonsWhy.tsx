import React from 'react';

import {
	ReasonOneSvg,
	ReasonThreeSvg,
	ReasonTwoSvg,
} from 'Assets/svg/rcInvite';

import { strings } from 'Constants/strings';

import LSpan from './localizedTags/localizedSpan';

type OwnProps = {
    mobile?: boolean;
};

type Props = OwnProps & typeof ReasonsWhySection.defaultProps;

class ReasonsWhySection extends React.PureComponent<Props> {

	static defaultProps = {
		mobile: false,
	};

	constructor(props: Props) {
		super(props);
	}

	render() {
		const { mobile } = this.props;
		return (
			<div className='reasons-why-wrapper'>
				<div className='reasons-why-container'>
					<ReasonOneSvg />
					<div className='reasons-why-title'>
						<LSpan>
							{
								strings.REFERRAL_PAGE.REASONS_WHY
									.PRICE_GUARANTEE.TITLE
							}
						</LSpan>
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							<LSpan>
								{
									strings.REFERRAL_PAGE.REASONS_WHY
										.PRICE_GUARANTEE.DESCRIPTION
								}
							</LSpan>
						</div>
					)}
				</div>
				<div className='reasons-why-container'>
					<ReasonTwoSvg />
					<div className='reasons-why-title'>
						<LSpan>
							{
								strings.REFERRAL_PAGE.REASONS_WHY.EXPERIENCES
									.TITLE
							}
						</LSpan>
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							<LSpan>
								{
									strings.REFERRAL_PAGE.REASONS_WHY
										.EXPERIENCES.DESCRIPTION
								}
							</LSpan>
						</div>
					)}
				</div>
				<div className='reasons-why-container'>
					<ReasonThreeSvg />
					<div className='reasons-why-title'>
						<LSpan>
							{strings.REFERRAL_PAGE.REASONS_WHY.HELP.TITLE}
						</LSpan>
					</div>
					{mobile ? null : (
						<div className='reasons-why-text'>
							<LSpan>
								{
									strings.REFERRAL_PAGE.REASONS_WHY.HELP
										.DESCRIPTION
								}
							</LSpan>
						</div>
					)}
				</div>
			</div>
		);
	}
}

export default ReasonsWhySection;
