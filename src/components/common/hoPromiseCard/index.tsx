import React, { useEffect, useMemo, useRef, useState } from 'react';

import LikeSvg from '@headout/onix/web/ui/fill/LikeFilled';
import PhoneSvg from '@headout/onix/web/ui/fill/PhoneFilled';
import TicketSvg from '@headout/onix/web/ui/fill/TicketFilled';
import { css } from '@headout/pixie/css';

import LinkCTA from 'Components/common/linkCTA';

import { HOPromiseSvg } from 'Assets/svg/trustMarkers/HOPromiseSvg';
import {
	ExternalLink,
	ExternalLinkHovered,
} from 'Assets/svg/trustMarkers/PromiseCardSvgs';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import colors from 'Static/typography/colors';

import { hoPromiseCardRecipe } from './styles';

export const HOPromiseCard = () => {
	const [showShimmer, setShowShimmer] = useState(false);
	const isMobile = useMemo(() => !PlatformUtils.isDesktop(), []);
	const styles = hoPromiseCardRecipe.raw({ isMobile });
	const lang = useAppSelector(getCurrentLanguageCode);
	const intl = useIntlAdapter();

	const cardRef = useRef(null);
	const observerRef = useRef<IntersectionObserver | null>(null);

	useEffect(() => {
		if (!isMobile) {
			setShowShimmer(true);
			return;
		}

		// for mobile — shimmer only when 100% visible
		const observer = new IntersectionObserver(
			entries => {
				const entry = entries[0];
				setShowShimmer(entry.intersectionRatio === 1);
			},
			{
				threshold: 1.0,
			},
		);
		observerRef.current = observer;
		if (cardRef.current) observer.observe(cardRef.current);
		return () => {
			if (observerRef.current) {
				observerRef.current.disconnect();
				observerRef.current = null;
			}
		};
	}, [isMobile]);

	const promiseItems = [
		{
			icon: <TicketSvg width={16} height={16} aria-hidden='true' />,
			title: intl.t('HO_PROMISE_CARD.VALID_TICKET_TITLE'),
			description: intl.t('HO_PROMISE_CARD.VALID_TICKET_DESC'),
		},
		{
			icon: <LikeSvg width={16} height={16} aria-hidden='true' />,
			title: intl.t('HO_PROMISE_CARD.EXPERIENCE_GUARANTEE_TITLE'),
			description: intl.t('HO_PROMISE_CARD.EXPERIENCE_GUARANTEE_DESC'),
		},
		{
			icon: <PhoneSvg width={16} height={16} aria-hidden='true' />,
			title: intl.t('HO_PROMISE_CARD.SUPPORT_TITLE'),
			description: intl.t('HO_PROMISE_CARD.SUPPORT_DESC'),
		},
	];

	const guaranteeUrl = `https://www.headout.com/${lang}/guarantee`;

	const handleClickPromiseCard = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.GUARANTEE_PROGRAM_CLICKED,
			[ANALYTICS_PROPERTIES.PLACEMENT]: 'Select Page Guarantee Card',
		});
		window.open(guaranteeUrl, '_blank', 'noopener noreferrer');
	};

	return (
		<div
			className={css(styles.card)}
			ref={cardRef}
			role='button'
			tabIndex={0}
			data-qa-marker='headout-promise-card'
			onClick={handleClickPromiseCard}
			onKeyDown={e => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					handleClickPromiseCard();
				}
			}}
			style={{
				background:
					'linear-gradient(145deg, #fef5e0 0%, #ffffff 40%) padding-box, linear-gradient(140deg,#ffeec8 0%,#ffeec8 35%,#f0f0f0 35%,#f0f0f0 100%) border-box',
				border: '1px solid transparent',
			}}
		>
			<div className={css(styles.header)}>
				<HOPromiseSvg
					className='block-svg'
					width={isMobile ? 90 : 117}
					height={isMobile ? 32 : 38}
					shimmer={showShimmer}
					animationInterval={12}
					animationDuration={1.5}
				/>

				{/* stopPropagation prevents the card onClick/onKeyDown from firing a second window.open */}
				{/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
				<div
					onClick={e => e.stopPropagation()}
					onKeyDown={e => e.stopPropagation()}
				>
					<LinkCTA
						as='text'
						href={guaranteeUrl}
						text={intl.t('HO_PROMISE_CARD.KNOW_MORE')}
						isExternalLink
						underline={false}
						linkType='grey1'
						size={isMobile ? 'small' : 'regular'}
						className='know-more-link'
						trailingIcon={
							<div className={css(styles.iconWrapper)}>
								<ExternalLink
									width={12}
									height={12}
									strokeColor={colors.GREY_DS.G2}
									className='icon default'
								/>
								<ExternalLinkHovered
									width={13}
									height={13}
									strokeColor={colors.GREY_DS.G2}
									className='icon hover'
								/>
							</div>
						}
					/>
				</div>
			</div>

			<div
				className={css(styles.cardContent)}
				data-qa-marker='headout-promise-content'
			>
				{promiseItems.map(({ icon, title, description }) => (
					<div
						key={title}
						className={css(styles.cardItem)}
						data-qa-marker='headout-promise-item'
					>
						<div className='content-icon'>{icon}</div>
						<div className='content-text'>
							<p
								className={css(styles.contentTitle)}
								data-qa-marker='headout-promise-item-title'
							>
								{title}
							</p>
							<p
								className='content-description'
								data-qa-marker='headout-promise-item-description'
							>
								{description}
							</p>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};
