import React, { useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';

import withCookies from 'HOC/withCookies';

import LoadingDots from 'Components/common/loadingDots';
import HeaderUserBox from 'Components/common/profileSection/headerUserBox';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import {
	getCurrentPage,
	getDomainConfig,
	getUser,
	getUserFetchStatus,
	isLoginModalOpen,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchUserDetails, signOut } from 'Thunks/user';
import { openLoginModal } from 'Actions/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import colors from 'Static/typography/colors';

const HeaderLoginBoxWrapper = styled.div`
	position: relative;
	margin-left: 0.75rem;
	display: flex;
	align-items: center;

	&:focus-visible {
		outline: 0.125rem solid ${colors.BRAND_COLORS.PURPS};
		border-radius: 0.25rem;
	}

	.login-popup {
		position: absolute;
		width: 18.75rem;
		min-height: 6.25rem;
		top: 2.375rem;
		right: 0;
		box-shadow: 0 -1px 12px rgba(0, 0, 0, 0.1);
		transition: all 0.2s ease-in-out 0s;
		max-height: 0;
		overflow: hidden;
		z-index: 10;
		background-color: ${colors.WHITE};
		opacity: 0;
		pointer-events: none;
		padding: 25px;

		&.hovered {
			z-index: 9999;
			top: 2.375rem;
			max-height: 31.25rem;
			opacity: 1;
			pointer-events: auto;
		}

		.login-button {
			padding: 0.9375rem 0.625rem;
			margin-bottom: 1.25rem;
		}

		.divider {
			margin: 0 1.25rem;
			border: 0;
			border-bottom: 1px solid ${colors.GREY.E7};
		}

		.login-pitch {
			margin-top: 1.25rem;

			.login-pitch-header {
				span {
					font-weight: 900;
					line-height: 0.71;
					font-size: 0.875rem;
				}
			}

			.login-pitch-list {
				.login-pitch-item-wrapper {
					margin-top: 1.25rem;
					display: flex;
					align-items: flex-start;
					white-space: normal;

					svg {
						width: 1.875rem;
						height: 1.875rem;
						margin-top: 0.125rem;
						flex-shrink: 0;
					}

					.login-pitch-item {
						margin-left: 1.25rem;

						span {
							font-size: 0.75rem;
							font-weight: 300;
						}
					}
				}
			}
		}
	}
`;

type HeaderLoginProps = {
	currentPage: string;
	user?: any;
	onSignOut?: (...args: any[]) => any;
	checkoutFlow?: boolean;
	onFetchUserDetails?: (...args: any[]) => any;
	isFetchingUser?: boolean;
	cookies?: any;
	openModal?: (...args: any[]) => any;
	isUserInfoLoading?: boolean;
	secondaryButton?: any;
	showWrapper?: boolean;
	isModalOpen?: boolean;
};

const HeaderLogin = ({
	onFetchUserDetails,
	cookies,
	onSignOut,
	user,
	currentPage,
	isUserInfoLoading,
	openModal,
	checkoutFlow,
	secondaryButton,
	showWrapper = true,
	isModalOpen,
}: HeaderLoginProps) => {
	const intl = useIntlAdapter();
	const signInButtonRef = React.useRef<HTMLButtonElement>(null);
	const wasModalOpenRef = React.useRef(false);

	React.useEffect(() => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onFetchUserDetails({ cookies });
	}, []);

	React.useEffect(() => {
		if (isModalOpen) {
			wasModalOpenRef.current = true;
		} else if (wasModalOpenRef.current) {
			wasModalOpenRef.current = false;
			requestAnimationFrame(() => {
				signInButtonRef.current?.focus();
			});
		}
	}, [isModalOpen]);

	const handleSignInButtonClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		openModal();
	};
	if (!showWrapper) return null;

	if (user) {
		return (
			<HeaderUserBox
				user={user}
				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onSignOut={() => onSignOut({ cookies })}
				currentPage={currentPage}
				checkoutFlow={checkoutFlow}
			/>
		);
	}

	return !isUserInfoLoading ? (
		<HeaderLoginBoxWrapper className='header-login-box-wrapper'>
			<Button
				ref={signInButtonRef}
				as={'button'}
				size={'small'}
				variant='primary'
				btnType={secondaryButton ? 'white' : 'black'}
				state={'default'}
				primaryText={intl.t('CMN_SIGN_IN')}
				onClick={handleSignInButtonClick}
				data-qa-marker='header-login-button'
				data-qa-id='header-login-button'
			/>
		</HeaderLoginBoxWrapper>
	) : (
		<LoadingDots />
	);
};

const mapStateToProps = (state: any) => ({
	currentPage: getCurrentPage(state),
	user: getUser(state),
	isUserInfoLoading: getUserFetchStatus(state),
	showWrapper: getDomainConfig(state)?.login?.showWrapper ?? true,
	isModalOpen: isLoginModalOpen(state),
});

const mapDispatchToProps = {
	onSignOut: signOut,
	onFetchUserDetails: fetchUserDetails,
	openModal: openLoginModal,
};

const ConnectedHeaderLogin = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return <HeaderLogin {...ownProps} {...stateProps} {...dispatchProps} />;
};

const HeaderLoginBox = withCookies(ConnectedHeaderLogin);

export default HeaderLoginBox;
