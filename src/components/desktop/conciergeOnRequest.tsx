import React from 'react';
import { withRouter } from 'next/router';
import {
	getCitiesMap,
	getCurrentCity,
	getCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import { CallSvg, ChatSvg, MailSvg } from 'Assets/svg/product';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { openChat } from 'Utils/chatUtils';
import {
	getPhoneNumber,
	triggerBookingRequestMail,
} from 'Utils/conciergeUtils';
import { getBooking, getProduct } from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import LSpan from '../common/localizedTags/localizedSpan';

type ConciergeOnRequestElementsProps = {
	currentCity?: any;
	product?: any;
	pricing?: any;
	booking?: any;
};

class ConciergeOnRequestElements extends React.Component<
	ConciergeOnRequestElementsProps & { intl: TIntlAdapter<string, string> }
> {
	getIntl(): TIntlAdapter<string, string> {
		return this.props.intl;
	}

	componentDidMount() {}

	onMailClick = () => {
		const { product, pricing, booking, currentCity } = this.props;
		triggerBookingRequestMail(product, pricing, booking, currentCity);
	};

	onChatClick = () => {
		openChat();
	};

	render() {
		const intl = this.getIntl();
		const { currentCity } = this.props;
		const phoneNumber = getPhoneNumber(currentCity);
		return (
			<div className='concierge-on-request'>
				<h2 className='limited-availability-header'>
					<LSpan>{intl.t('CPCOR_LIMITED_AVAILABILITY.header')}</LSpan>
				</h2>
				<ul className='limited-availability-subtext'>
					<li>
						<LSpan>
							{intl.t('CPCOR_LIMITED_AVAILABILITY.content.line1')}
						</LSpan>
					</li>
					<li>
						<LSpan>
							{intl.t('CPCOR_LIMITED_AVAILABILITY.content.line2')}
						</LSpan>
					</li>
					<li>
						<LSpan>
							{intl.t('CPCOR_LIMITED_AVAILABILITY.content.line3')}
						</LSpan>
					</li>
				</ul>
				<div className='help-sections-wrapper'>
					<div
						className='help-section chat-section'
						onClick={this.onChatClick}
					>
						<ChatSvg />
						<div className='help-section-item'>
							<LSpan>{intl.t('CMN_CONTACT.chat')}</LSpan>
						</div>
					</div>
					<div className='help-section call-section'>
						<CallSvg />
						<div className='help-section-item'>
							<LSpan>
								{intl.formatMessage(
									'CMN_CONTACT.call',
									phoneNumber,
								)}
							</LSpan>
						</div>
					</div>
					<div
						className='help-section mail-section'
						onClick={this.onMailClick}
					>
						<MailSvg />
						<div className='help-section-item'>
							<LSpan>{intl.t('CMN_CONTACT.email')}</LSpan>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const zState = ownProps?.zState ?? {};
	const id =
		ownProps?.id ?? ownProps?.router?.query?.id ?? ownProps.product?.id;

	return {
		currentCity: getCurrentCity(zState),
		product: getProduct(state, id) || ownProps.product,
		booking: getBooking(state, id) || ownProps.booking,
	};
};

const selectConciergeOnRequestZState = (state: TStoreState) => ({
	currentCityCode: getCurrentCityCode(state),
	cities: getCitiesMap(state),
});

const ConnectedConciergeOnRequestElements = (ownProps: any) => {
	const zState = useZStore(selectConciergeOnRequestZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	return (
		<ConciergeOnRequestElements
			{...ownProps}
			{...stateProps}
			dispatch={dispatch}
		/>
	);
};

const ConciergeOnRequestConnected = withRouter(
	ConnectedConciergeOnRequestElements,
);

export default function ConciergeOnRequest(props: any) {
	const intl = useIntlAdapter() as TIntlAdapter<string, string>;
	return <ConciergeOnRequestConnected {...props} intl={intl} />;
}
