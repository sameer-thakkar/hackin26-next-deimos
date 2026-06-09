import React, { useState } from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { keyframes } from 'styled-components';

import { Box, Button } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { DraggableBottomSheet } from '@headout/espeon/components/common/DraggableBottomSheet';
import { Image } from '@headout/espeon/components/common/Image';
import { css as pixiecss, cx } from '@headout/pixie/css';

import { RightNoTailArrow } from 'Assets/svg/profilePage';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { ENDPOINTS } from 'Utils/apiEndpoints';
import { error } from 'Utils/logUtils';
import { getApiBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { signOut } from 'Thunks/user';

import colors from 'Static/typography/colors';

import { DELETE_ACCOUNT_MEDIA_URL } from '../profileSection/deleteAccount/utils';

const spinAnimation = keyframes`
	0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
`;
const Loader = styled.div`
	height: 1.5rem;
	width: 1.5rem;
	border-radius: 50%;
	border: 4px solid ${colors.GREY_DS.G6};
	border-top: 4px solid ${colors.BLACK};
	animation: ${spinAnimation} 1s infinite;

	@media (max-width: 768px) {
		width: 2.5rem;
		height: 2.5rem;
	}
`;
const AccountSettings = () => {
	const intl = useIntlAdapter();
	const [modalVisibleName, setModalVisibleName] = useState<string | null>(
		null,
	);
	const router = useRouter();
	const dispatch = useAppDispatch();
	const postDeleteAccount = async () => {
		const url = `${getApiBaseUrl()}${ENDPOINTS.REQUEST_ACCOUNT_DELETION}`;
		setModalVisibleName('LOADING-MODAL');
		return fetch(url, {
			method: 'POST',
		})
			.then(response => response.json())
			.then(res => {
				if (res.error) {
					setModalVisibleName('ERROR-MODAL');
				} else {
					setModalVisibleName(null);
					dispatch(signOut());
					router.push('/profile/account-settings/delete-success');
				}
			})
			.catch(err => {
				setModalVisibleName('ERROR-MODAL');
				error(err);
			});
	};

	const renderBottomSheetContent = () => {
		switch (modalVisibleName) {
			case 'DELETE-MODAL':
				return (
					<div className={deleteConfirmationModalContainer}>
						<div className={scrollableContent}>
							<Box
								display='flex'
								width='100%'
								alignItems='center'
								justifyContent='center'
								paddingTop={24}
							>
								<Image
									url={DELETE_ACCOUNT_MEDIA_URL}
									alt='Delete Account Illustration'
									width={300}
									height={180}
									data-qa-marker='delete-account-icon'
									fetchPriority='high'
									className={pixiecss({
										textAlign: 'center',

										'& img': {
											display: 'inline-block',
										},
									})}
								/>
							</Box>
							<h2
								className={legalTextHeadingWithMargin}
								data-qa-marker='delete-account-title'
							>
								{intl.t('THINK_TWICE')}
							</h2>
							<div className={cx(legalText, legalTextMargin)}>
								{intl.t('ACCOUNT_DELETE_TEXT_1')}
							</div>
							<div className={legalText}>
								{intl
									.t('ACCOUNT_DELETE_TEXT_2')
									.split(intl.t('FT_SUPPORT_MAIL'))
									.map(
										(
											part: string,
											index: number,
											array: string[],
										) => (
											<>
												{part}
												{index < array.length - 1 && (
													<a
														className={linkText}
														href={`mailto:${intl.t(
															'FT_SUPPORT_MAIL',
														)}`}
													>
														{intl.t(
															'FT_SUPPORT_MAIL',
														)}
													</a>
												)}
											</>
										),
									)}
							</div>
							<div className={legalText}>
								{intl.t('ACCOUNT_DELETE_TEXT_3')}
							</div>
						</div>
						<div className={deleteButtonContainer}>
							<Button
								as={'button'}
								size='medium'
								variant='tertiary'
								state={'default'}
								btnType='black'
								primaryText={intl.t('CANCEL')}
								onClick={() => setModalVisibleName(null)}
							/>
							<Button
								as={'button'}
								btnType='black'
								size='medium'
								variant='primary'
								state={'default'}
								primaryText={intl.t('DELETE')}
								onClick={postDeleteAccount}
							/>
						</div>
					</div>
				);
			case 'LOADING-MODAL':
				return (
					<div className={loadingModalContainer}>
						<div className={loadingAnimation}>
							<Loader />
						</div>
						<div className={processingTextHeading}>
							{intl.t('PROCESSING_DELETION')}
						</div>
						<div className={doNotCloseText}>
							{intl.t('PLEASE_PAGE_DO_CLOSE')}
						</div>
					</div>
				);
			case 'ERROR-MODAL':
				return (
					<div className={errorModalContainer}>
						<div className={failedHeadingText}>
							{intl.t('REQUEST_FAILED')}
						</div>
						<div className={failedSubText}>
							{intl.t('WERE_DELETION_INITIATE_REQUEST')}
						</div>
						<Button
							as={'button'}
							size='large'
							variant='primary'
							state={'default'}
							primaryText={intl.t('OKAY')}
							btnType='black'
							onClick={() => setModalVisibleName(null)}
							className={okayCTA}
						/>
					</div>
				);
			default:
				return null;
		}
	};

	return (
		<div className={container}>
			<div
				onClick={() => setModalVisibleName('DELETE-MODAL')}
				onKeyDown={e => {
					if (e.key === 'Enter' || e.key === ' ') {
						setModalVisibleName('DELETE-MODAL');
					}
				}}
				className={deleteAccountCTAContainer}
				tabIndex={0}
				role='button'
			>
				<span>{intl.t('DELETE_ACCOUNT')}</span>
				<RightNoTailArrow className='down-arrow' />
			</div>
			<Conditional if={modalVisibleName !== null}>
				<DraggableBottomSheet
					onCloseCompletion={() => setModalVisibleName(null)}
					sheetHeight='auto'
					enableDrag={modalVisibleName !== 'LOADING-MODAL'}
					zIndex={100001} //modal needs to appear on top of header
				>
					{renderBottomSheetContent()}
				</DraggableBottomSheet>
			</Conditional>
		</div>
	);
};

export default AccountSettings;

const container = pixiecss({
	padding: '2rem 1.5rem',
});
const failedHeadingText = pixiecss({
	textStyle: 'heading.regular',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/600',
});
const failedSubText = pixiecss({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginTop: '8px',
});

const legalText = pixiecss({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginBottom: '12px',
	margin: '16px 0',
	paddingLeft: '10px',
	position: 'relative',
	listStyle: 'none',
	'&::before': {
		content: '""',
		position: 'absolute',
		left: '0',
		top: '8px',
		width: '4px',
		height: '4px',
		backgroundColor: 'semantic.text.grey.2',
		borderRadius: '50%',
	},
});
const legalTextMargin = pixiecss({
	marginBottom: '12px',
});
const legalTextHeading = pixiecss({
	textStyle: 'heading.regular',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/600',
});
const legalTextHeadingWithMargin = pixiecss({
	textStyle: 'heading.regular',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/600',
	marginTop: '12px',
});
const processingTextHeading = pixiecss({
	textStyle: 'heading.regular',
	color: 'Color/Semantic/Text/grey-1',
	fontWeight: 'Font/Font Weight/600',
	marginTop: '16px',
	marginBottom: '16px',
	textAlign: 'center',
});
const doNotCloseText = pixiecss({
	textStyle: 'para.regular',
	color: 'Color/Semantic/Text/grey-2',
	fontWeight: 'Font/Font Weight/300',
	marginTop: '8px',
	marginBottom: '72px',
	textAlign: 'center',
});
const deleteAccountCTAContainer = pixiecss({
	display: 'flex',
	justifyContent: 'space-between',
});
const deleteConfirmationModalContainer = pixiecss({
	display: 'flex',
	flexDirection: 'column',
	height: '100%',
	padding: '1rem 1.5rem',
});
const deleteButtonContainer = pixiecss({
	display: 'flex',
	flexDirection: 'row',
	marginTop: 'auto',
	paddingTop: '1rem',
	gap: '12px',
});
const loadingModalContainer = pixiecss({
	padding: '2rem 1.5rem',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	textAlign: 'center',
});
const loadingAnimation = pixiecss({
	alignContent: 'center',
	display: 'flex',
	marginTop: '72px',
});
const okayCTA = pixiecss({ marginTop: '32px' });
const linkText = pixiecss({
	textStyle: 'ui.label.underline.regular.heavy',
	color: '#E5006E',
});

const scrollableContent = pixiecss({
	maxHeight: 'calc(85vh - 80px)', // Account for button container height
	overflowY: 'auto',
	paddingBottom: '1rem',
});

const errorModalContainer = pixiecss({
	padding: '1.5rem',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	textAlign: 'center',
});
