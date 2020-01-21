import React from 'react';
import PropTypes from 'prop-types';
import UrlUtils from 'Utils/urlUtils';
import { CITY_CODES } from 'Constants/constants';
import EmbedSvg from '../core/common/embedSVG';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class CashbackMissed extends React.Component {
	getText = (cashback, credits, link) => (
		<div className='cashback-missed-wrapper'>
			<div className='cashback-missed-content'>
				<div className='cashback-missed'>
					<EmbedSvg
						className='money-svg'
						path={this.productPageSvg}
						symbolID='money-illustration'
					/>
					<div className='cashback-missed-text'>
						<div className='major-text'>
							<LSpan>
								{strings.formatString(
									strings.CNF_MISSED_CASHBACK,
									cashback || credits,
								)}
							</LSpan>
						</div>
						<div className='minor-text'>
							<LSpan>
								{strings.formatString(
									strings.CNF_CASHBACK_SIGN_IN,
									credits,
								)}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='cashback-missed-claim'>
					<a href={link} className='block cashback-claim-link'>
						<LSpan>{strings.CNF_CLAIM_NOW}</LSpan>
					</a>
				</div>
			</div>
		</div>
	);

	productPageSvg = require('static/svg/product.svg');

	render() {
		const { currentCityCode, cashback } = this.props;
		const sanitizedCity = UrlUtils.getApiString(currentCityCode);
		switch (sanitizedCity) {
			case CITY_CODES.DUBAI:
			case CITY_CODES.ABU_DHABI:
				return this.getText(
					cashback,
					'AED 20',
					'https://www.headout.com/cashback/cashbackuae',
				);
			case CITY_CODES.NEW_YORK:
				return this.getText(
					cashback,
					'$10',
					'https://www.headout.com/cashback/cashbackusa',
				);
			default:
				return null;
		}
	}
}

CashbackMissed.propTypes = {
	currentCityCode: PropTypes.string.isRequired,
	cashback: PropTypes.string,
};

export default CashbackMissed;
