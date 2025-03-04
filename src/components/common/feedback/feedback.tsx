import React, { useCallback, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';

import { Button, Icon } from '@headout/eevee';
import CheckmarkInsideCircleFilled from '@headout/onix/web/ui/checkmark/CheckmarkInsideCircleFilled';
import CloudUpload from '@headout/onix/web/ui/stroke/CloudUpload';
import InfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css, cx } from '@headout/pixie/css';

import Logo from 'Containers/common/logo';

import { notify } from 'Components/common/notify';

import { ENDPOINTS } from 'Utils/apiEndpoints';
import fetchWrapper from 'Utils/fetchWrapper';
import PlatformUtils from 'Utils/platformUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

import LH1 from '../localizedTags/localizedHeading1';
import LH2 from '../localizedTags/localizedHeading2';
import LP from '../localizedTags/localizedParagraph';

import { feedbackImageURL } from './constants';
import ImagePreview from './feedbackInputSection';
import {
	alertBorder,
	container,
	containerDeskTop,
	containerWithImageDesktop,
	containerWithImageMobile,
	customFileUpload,
	emailBookingContainerMobile,
	emailBookingContainerWeb,
	feedbackErrorContainer,
	feedbackInfoContainer,
	feedbackPaddingHorizontal,
	feedbackTickStyle,
	fullNameErroStyle,
	imageCountError,
	imageErrorContainer,
	imageErrorText,
	imagePlaceholderContainer,
	imageUploadBorderContainer,
	imageUploadText,
	innerContainer,
	innerContainerEmpty,
	innerContainerNoBorder,
	inputEmailWidthDesktop,
	inputEmailWidthMobile,
	inputField,
	inputNameContainerDesktop,
	inputNameContainermobile,
	logoDesktop,
	logoMobile,
	mainContainerDesktop,
	mainContainerMobile,
	marginTopBookingTextMobile,
	marginTopBookingTextWeb,
	marginTopFeedbackTitle,
	minimumText,
	orText,
	orTextDesktop,
	placeHolderImageMargin,
	previewImageContainer,
	required,
	submitEnabled,
	textHeading,
	warningImagePadding,
	yourFeedbackText,
	yourFeedbackTextMobile,
} from './style';

type FeedbackData = {
	fullName: string;
	email: string;
	feedback: string;
	bookingId: string;
};
type FormError = {
	fullName: boolean;
	email: boolean;
	feedback: boolean;
	bookingId: boolean;
	images: boolean;
};

const FeedbackForm = () => {
	const isMobile = !PlatformUtils.isDesktop();

	const router = useRouter();
	const [feedbackSubmitLoading, setFeedbackSubmitLoading] =
		useState<boolean>(false);
	const [files, setFiles] = useState<File[]>([]);
	const [feedBackData, setFeedBackData] = useState<FeedbackData>({
		fullName: '',
		email: '',
		feedback: '',
		bookingId: '',
	});
	const [formError, setFormError] = useState<FormError>({
		fullName: false,
		email: false,
		feedback: false,
		bookingId: false,
		images: false,
	});

	const { bookingId, email, feedback, fullName } = feedBackData;
	const isSubmitButtonEnabled = useMemo(() => {
		return (bookingId || email) && feedback.length >= 30 && fullName;
	}, [bookingId, email, feedback, fullName]);

	const handleChange = useCallback(
		(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			const { name, value } = event.target;
			setFeedBackData(prevData => ({
				...prevData,
				[name]: value,
			}));
		},
		[],
	);

	const inputFileHandler = useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			setFormError(prev => ({
				...prev,
				images: false,
			}));
			if (event.target.files) {
				const newFiles = Array.from(event.target.files);

				const combinedFiles = [...files, ...newFiles];

				const uniqueFiles = Array.from(
					new Map(
						combinedFiles.map(file => [
							`${file.name}-${file.size}`,
							file,
						]),
					).values(),
				);

				if (uniqueFiles.length > 3) {
					setFormError(prev => ({
						...prev,
						images: true,
					}));
				} else {
					setFormError(prev => ({
						...prev,
						images: false,
					}));
					setFiles(uniqueFiles);
				}
			}
		},
		[files, setFormError, setFiles],
	);

	const onInputFocus = useCallback(
		(event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			const inputName = event.target.name as keyof FormError;
			setFormError(prev => ({
				...prev,
				[inputName]: false,
			}));
		},
		[],
	);

	type FeedBackData = {
		fullName: string;
		email: string;
		feedback: string;
		bookingId: string;
	};

	const onInputBlur = useCallback(
		(event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			const inputName = event.target.name as keyof FeedBackData;
			const textLength = event.target.value.length;
			if (inputName === 'fullName' && textLength === 0) {
				setFormError(prev => ({
					...prev,
					fullName: true,
				}));
			}

			if (
				(inputName === 'email' || inputName === 'bookingId') &&
				!feedBackData.bookingId &&
				!feedBackData.email
			) {
				setFormError(prev => ({
					...prev,
					email: true,
					bookingId: true,
				}));
			}

			if (
				inputName === 'feedback' &&
				textLength >= 0 &&
				textLength < 30
			) {
				setFormError(prev => ({
					...prev,
					feedback: true,
				}));
			}
		},
		[feedBackData],
	);
	const clearAllErrorMessage = () => {
		setFormError({
			fullName: false,
			email: false,
			feedback: false,
			bookingId: false,
			images: false,
		});
	};
	const sendFeedbackData = useCallback(async (formData: FormData) => {
		try {
			const url = `${getApiBaseUrl()}${ENDPOINTS.FEEDBACK_SUBMIT}`;
			const response = await fetchWrapper(url, {
				method: 'POST',
				body: formData,
			});
			return response;
		} catch (error) {
			throw new Error('Something went wrong');
		}
	}, []);

	const submitFeedbackForm = useCallback(async () => {
		clearAllErrorMessage();
		setFeedbackSubmitLoading(true);
		const formData = new FormData();
		Object.entries(feedBackData).forEach(([key, value]) => {
			formData.append(key, value);
		});
		files?.forEach(file => {
			formData.append('images', file);
		});

		try {
			const response = await sendFeedbackData(formData);

			if (response.ok) {
				notify.show(strings.FEEDBACK.THANKS_FEEDBACK, 'success', 3000);
				router.push('/');
			} else {
				notify.show('Something went wrong', 'error', 3000);
			}
		} catch (error) {
			notify.show('Something went wrong', 'error', 3000);
		} finally {
			setFeedbackSubmitLoading(false);
		}
	}, [feedBackData, files]);
	return (
		<div className={isMobile ? mainContainerMobile : mainContainerDesktop}>
			<div
				className={
					isMobile
						? containerWithImageMobile
						: containerWithImageDesktop
				}
			>
				<Image
					src={
						isMobile
							? `${feedbackImageURL}/mweb_feedback_banner.png`
							: `${feedbackImageURL}/dweb_feedback_banner.png`
					}
					width={744}
					height={isMobile ? 198 : 800}
					alt='feedback image'
				/>
				<div className={isMobile ? logoMobile : logoDesktop}>
					{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
					<Logo clickUrl='/' forceFullyWhitewash={true} />
				</div>
				<LP
					className={
						isMobile ? yourFeedbackTextMobile : yourFeedbackText
					}
				>
					{strings.FEEDBACK.YOUR_FEEDBACK}
				</LP>
			</div>
			<div className={isMobile ? container : containerDeskTop}>
				<div
					className={
						isMobile
							? inputNameContainermobile
							: inputNameContainerDesktop
					}
				>
					<LH1 className={textHeading}>
						{strings.PMPCMN_FULL_NAME}
						<span className={required}>*</span>
					</LH1>
					<input
						className={cx(
							inputField,
							formError.fullName && alertBorder,
						)}
						type='text'
						name='fullName'
						placeholder={strings.FEEDBACK.ENTER_NAME}
						onChange={handleChange}
						onFocus={onInputFocus}
						onBlur={onInputBlur}
					/>
					{formError.fullName ? (
						<LP className={cx(required, fullNameErroStyle)}>
							<div className={warningImagePadding}>
								<Icon svg={InfoCircle} width={16} />
							</div>
							{strings.FEEDBACK.PLEASE_ENTER_NAME}
						</LP>
					) : null}
				</div>
				<div
					className={
						isMobile
							? emailBookingContainerMobile
							: emailBookingContainerWeb
					}
				>
					<div>
						<LH1 className={textHeading}>
							{strings.CPCF_EMAIL.displayname}
						</LH1>
						<input
							className={cx(
								inputField,
								formError.bookingId &&
									formError.email &&
									alertBorder,
								isMobile
									? inputEmailWidthMobile
									: inputEmailWidthDesktop,
							)}
							type='text'
							name='email'
							placeholder={strings.FEEDBACK.ENTER_EMAIL}
							onChange={handleChange}
							onFocus={onInputFocus}
							onBlur={onInputBlur}
						/>
					</div>
					<div className={isMobile ? orText : orTextDesktop}>
						{strings.FEEDBACK.OR}
					</div>
					<div>
						<LH2
							className={cx(
								textHeading,
								isMobile
									? marginTopBookingTextMobile
									: marginTopBookingTextWeb,
							)}
						>
							{strings.PAYMENT_PROOF_BOOKING_ID}
						</LH2>
						<input
							className={cx(
								inputField,
								formError.bookingId &&
									formError.email &&
									alertBorder,
								isMobile
									? inputEmailWidthMobile
									: inputEmailWidthDesktop,
							)}
							type='text'
							placeholder={strings.FEEDBACK.ENTER_BOOKING_ID}
							name='bookingId'
							onChange={handleChange}
							onFocus={onInputFocus}
							onBlur={onInputBlur}
						/>
					</div>
				</div>
				{formError.bookingId && formError.email ? (
					<LP className={cx(required, fullNameErroStyle)}>
						<div className={warningImagePadding}>
							<Icon svg={InfoCircle} width={16} />
						</div>
						{strings.FEEDBACK.EMAIL_BOOKING_ERROR}
					</LP>
				) : null}

				<div className={marginTopFeedbackTitle}>
					<LH1 className={textHeading}>
						{strings.FEEDBACK.FEEDBACK_TITLE}{' '}
						<span className={required}>*</span>
					</LH1>
					<textarea
						rows={10}
						spellCheck='false'
						placeholder={strings.FEEDBACK.FEEDBACK_PLACEHOLDER}
						className={cx(
							inputField,
							formError.feedback && alertBorder,
						)}
						name='feedback'
						onChange={handleChange}
						onFocus={onInputFocus}
						onBlur={onInputBlur}
					/>
				</div>
				<div className={feedbackInfoContainer}>
					{formError.feedback ? (
						<LP className={cx(required, feedbackErrorContainer)}>
							<div className={warningImagePadding}>
								<Icon svg={InfoCircle} width={16} />
							</div>
							{strings.FEEDBACK.PLEASE_ENTER_FEEDBACK}
							<span className={feedbackPaddingHorizontal}>|</span>
						</LP>
					) : (
						<LP className={minimumText}>
							{strings.FEEDBACK.MIN_CHARS}{' '}
							<span className={feedbackPaddingHorizontal}>|</span>
						</LP>
					)}
					{feedBackData.feedback.length >= 30 ? (
						<div className={feedbackTickStyle}>
							<Icon
								svg={CheckmarkInsideCircleFilled}
								width={15}
								className={css({
									color: 'core.okaygreen.700',
								})}
							/>
						</div>
					) : null}
					<LP
						className={cx(
							minimumText,
							formError.feedback && alertBorder,
						)}
					>
						{feedBackData.feedback.length > 0 &&
						feedBackData.feedback.length <= 30
							? feedBackData.feedback.length
							: 30}
						/30
					</LP>
				</div>
				<div className={marginTopFeedbackTitle}>
					<LH2 className={textHeading}>{strings.FEEDBACK.PHOTOS}</LH2>
					<div
						className={cx(
							customFileUpload,
							formError.images && alertBorder,
						)}
					>
						{files?.length == 0 ? (
							<label>
								{/*  */}
								<div
									className={cx(
										innerContainer,
										files?.length > 0 &&
											innerContainerNoBorder,
									)}
								>
									<div className={imagePlaceholderContainer}>
										<Icon
											svg={CloudUpload}
											width={43}
											className={css({
												color: 'core.grey.600',
											})}
										/>
										<LP className={imageUploadText}>
											{
												strings.FEEDBACK
													.DRAG_AND_DROP_MESSAGE
											}
										</LP>
										<input
											type='file'
											id='input-image-upload'
											multiple
											style={{ display: 'none' }}
											onChange={inputFileHandler}
											accept='image/*'
										/>
									</div>
								</div>
							</label>
						) : (
							<div
								className={cx(
									innerContainerNoBorder,
									innerContainerEmpty,
								)}
							>
								{files?.length < 3 ? (
									<label>
										<div
											className={cx(
												previewImageContainer,
												imageUploadBorderContainer,
											)}
										>
											{/*  */}
											{isMobile ? (
												<Icon
													svg={CloudUpload}
													height={16}
													className={css({
														color: 'core.grey.600',
													})}
												/>
											) : (
												<Icon
													svg={CloudUpload}
													height={24}
													className={css({
														color: 'core.grey.600',
													})}
												/>
											)}

											<input
												type='file'
												id='input-image-upload'
												multiple
												style={{ display: 'none' }}
												onChange={inputFileHandler}
												accept='image/*'
											/>
										</div>
									</label>
								) : null}
								<div className={placeHolderImageMargin}>
									<ImagePreview
										files={files}
										setFiles={setFiles}
									/>
								</div>
							</div>
						)}
					</div>
					<div className={imageErrorContainer}>
						{formError.images ? (
							<LP className={cx(required, imageErrorText)}>
								<div className={warningImagePadding}>
									<Icon svg={InfoCircle} width={16} />
								</div>
								{strings.FEEDBACK.FILE_SIZE_UPLOAD}
							</LP>
						) : (
							<LP className={minimumText}>
								{strings.FEEDBACK.MAX_SIZE}
							</LP>
						)}
						<LP
							className={cx(
								formError.images
									? imageCountError
									: minimumText,
							)}
						>
							{files?.length || 0}/3
						</LP>
					</div>
				</div>
				<Button
					as='button'
					size='large'
					state={
						isSubmitButtonEnabled && !feedbackSubmitLoading
							? 'default'
							: 'disabled'
					}
					className={submitEnabled}
					onClick={submitFeedbackForm}
					primaryText={strings.FEEDBACK.SUBMIT}
				/>
			</div>
		</div>
	);
};

export default FeedbackForm;
