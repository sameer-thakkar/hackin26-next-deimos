import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import DOMPurify from 'dompurify';
import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import { Button, Icon, Text, Toast } from '@headout/eevee';
import AlertTriangle from '@headout/onix/web/ui/stroke/AlertTriangle';
import { token } from '@headout/pixie/tokens';

import Conditional from 'Components/common/conditional';
import FullPageModal from 'Components/mobile/FullPageModal/FullPageModal';

import { CityItineraryBackground } from 'Assets/svg/CityItineraryBackground';
import { DoubleStars } from 'Assets/svg/DoubleStars';

import { trackEvent } from 'Utils/analytics';
import { error as logError } from 'Utils/logUtils';
import { getUser } from 'Utils/stateUtils';

import { openLoginModal, setLoginModalFlowType } from 'Actions/user';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { LOGIN_MODAL_FLOW_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import 'swiper/css';

import { aiItineraryWidgetStyles, searchButtonOverrideStyles } from './styles';
import type { TAiItineraryResponse, TAiItineraryWidget } from './types';
import { fetchAiItineraryData, SCROLL_OFFSET, showErrorToast } from './utils';

const AiItineraryWidget = ({
	cityCode,
	cityDisplayName,
}: TAiItineraryWidget) => {
	const defaultPrompt = strings.formatString(
		strings.AI_ITINERARY.DEFAULT_PROMPT,
		cityDisplayName,
	);
	const [searchQuery, setSearchQuery] = useState(defaultPrompt);
	const [showItineraryModal, setShowItineraryModal] = useState(false);
	const [itineraryResponse, setItineraryResponse] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const styles = aiItineraryWidgetStyles();
	const user = useSelector(getUser);
	const router = useRouter();
	const dispatch = useDispatch();
	const hasTrackedFirstInput = useRef<boolean>(false);
	const originalSearchQuery = useRef<string>('');
	const containerRef = useRef<HTMLInputElement>(null);

	const handleInputFocus = () => {
		const container = containerRef.current;
		if (!container) return;

		const rect = container.getBoundingClientRect();

		window.scrollTo({
			top: window.scrollY + rect.top - SCROLL_OFFSET,
			behavior: 'smooth',
		});
	};

	useEffect(() => {
		const onHashChange = () => {
			if (window.location.hash !== '#itineraryResponse') {
				setShowItineraryModal(false);
			}
		};

		window.addEventListener('hashchange', onHashChange);

		return () => {
			window.removeEventListener('hashchange', onHashChange);
		};
	}, []);

	const showSignInSheet = () => {
		dispatch(setLoginModalFlowType(LOGIN_MODAL_FLOW_TYPE.AI_ITINERARY));
		dispatch(openLoginModal());
	};

	const getItineraryResponse = async (itineraryRequest: string) => {
		const userPrompt = itineraryRequest.trim();
		originalSearchQuery.current = userPrompt;
		setLoading(true);
		try {
			const data: TAiItineraryResponse = await fetchAiItineraryData(
				cityCode,
				{
					userPrompt,
				},
			);
			const { content } = data.result;
			const sanitizedData = DOMPurify.sanitize(content);
			setItineraryResponse(sanitizedData);
			router.push('#itineraryResponse');
			setShowItineraryModal(true);
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.TOFU_AI_ITINERARY
						.AI_CONCIERGE_RESULT_MODAL_SHOWN,
				[ANALYTICS_PROPERTIES.PROMPT_TEXT]: userPrompt,
				[ANALYTICS_PROPERTIES.CITY]: cityDisplayName,
			});
		} catch (err: any) {
			showErrorToast(err.status, setError, userPrompt);
			logError(err);
		} finally {
			setLoading(false);
		}
	};

	const handleCTAClick = () => {
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.TOFU_AI_ITINERARY.AI_CONCIERGE_CTA_CLICKED,
			[ANALYTICS_PROPERTIES.PROMPT_TEXT]: searchQuery,
		});
		user ? getItineraryResponse(searchQuery) : showSignInSheet();
	};

	const closeItineraryModal = () => {
		setShowItineraryModal(false);
		router.back();
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.TOFU_AI_ITINERARY
					.AI_CONCIERGE_RESULT_MODAL_CLOSED,
			[ANALYTICS_PROPERTIES.PROMPT_TEXT]: originalSearchQuery.current,
		});
	};

	const handlePromptClick = useCallback(
		(promptText: string, promptIndex: number) => {
			if (loading) return;
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.TOFU_AI_ITINERARY
						.AI_CONCIERGE_PROMPT_SELECTED,
				[ANALYTICS_PROPERTIES.PROMPT_TEXT]: promptText,
				[ANALYTICS_PROPERTIES.RANKING]: promptIndex + 1,
			});
			// Delay state update to allow button animation to complete before updating input field
			setTimeout(() => {
				setSearchQuery(promptText);
			}, 300);
			user ? getItineraryResponse(promptText) : showSignInSheet();
		},
		[loading, user, getItineraryResponse, showSignInSheet],
	);

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const itineraryInput = e.target.value;
		if (!hasTrackedFirstInput.current && itineraryInput.trim().length > 0) {
			hasTrackedFirstInput.current = true;
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.TOFU_AI_ITINERARY
						.AI_CONCIERGE_PROMPT_TYPED_IN,
			});
		}
		setSearchQuery(itineraryInput);
	};

	const getButtonState = () => {
		if (loading) {
			return 'loading';
		} else if (!searchQuery?.trim()) {
			return 'disabled';
		} else {
			return 'default';
		}
	};

	return (
		<>
			<div className={styles.container} ref={containerRef}>
				<Text
					as='h3'
					textStyle='heading.medium'
					color='semantic.text.black.translucent'
					mx='space.16'
					className={styles.sectionTitle}
				>
					{strings.formatString(
						strings.AI_ITINERARY.TITLE,
						cityDisplayName,
					)}
					<DoubleStars className={styles.titleDecoration} />
				</Text>
				<Text
					as='p'
					textStyle='para.small'
					color='semantic.text.black.translucent'
					mx='space.16'
				>
					{strings.AI_ITINERARY.CAPTION}
				</Text>
				<div className={styles.inputBox}>
					<input
						placeholder={strings.formatString(
							strings.AI_ITINERARY.INPUT_PLACEHOLDER,
							cityDisplayName,
						)}
						onFocus={handleInputFocus}
						className={styles.input}
						type='text'
						value={searchQuery}
						onChange={handleInputChange}
						maxLength={255}
						aria-label='AI Itinerary search'
					/>
					<Button
						as='button'
						width={106}
						btnType='black'
						icon={null}
						onClick={handleCTAClick}
						primaryText={strings.AI_ITINERARY.CTA_LABEL}
						size='small'
						state={getButtonState()}
						variant='primary'
						overrideStyles={{ root: searchButtonOverrideStyles }}
					/>
				</div>

				<Swiper
					wrapperClass={styles.slidesWrapper}
					autoplay={{ delay: 3000, disableOnInteraction: false }}
					slidesOffsetBefore={16}
					slidesOffsetAfter={16}
					spaceBetween={12}
					speed={200}
					loop={true}
					modules={[Autoplay]}
					slidesPerView={'auto'}
				>
					{strings.AI_ITINERARY.PROMPTS.map(
						(prompt: string, i: number) => {
							const formattedPrompt = strings.formatString(
								prompt,
								cityDisplayName,
							);
							return (
								<SwiperSlide
									key={formattedPrompt}
									className={styles.slide}
								>
									{/* Using div instead of button to avoid global :active button filter style */}
									<div
										className={styles.prompt}
										role='button'
										tabIndex={i}
										onClick={() =>
											handlePromptClick(
												formattedPrompt,
												i,
											)
										}
									>
										{formattedPrompt}
									</div>
								</SwiperSlide>
							);
						},
					)}
				</Swiper>
				<FullPageModal
					isOpen={showItineraryModal}
					onClose={closeItineraryModal}
					BackgroundImage={CityItineraryBackground}
				>
					<div
						className={styles.modal}
						dangerouslySetInnerHTML={{ __html: itineraryResponse }}
					></div>
				</FullPageModal>
			</div>
			<Conditional if={error}>
				<div className={styles.toastWrapper}>
					<Toast
						icon={
							<Icon
								svg={AlertTriangle}
								className={styles.toastIcon}
							/>
						}
						autoClose
						open
						duration={4000}
						onClose={() => setError('')}
						content={error}
						offset={72}
						backgroundColor={token('colors.core.warningred.100')}
						size='small'
						position='fixed'
					/>
				</div>
			</Conditional>
		</>
	);
};

export default AiItineraryWidget;
