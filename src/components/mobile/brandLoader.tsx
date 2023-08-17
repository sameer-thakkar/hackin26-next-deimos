import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import classNames from 'classnames';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';

import Blimp from 'Assets/svg/header/Blimp';
import { ByText, LeftDash, RightDash } from 'Assets/svg/header/ByHeadout';
import HeadoutText from 'Assets/svg/header/HeadoutText';

import { QUERY_PARAM } from 'Constants/constants';

import colors from 'Static/typography/colors';

export const PageLoaderContainer = styled.div`
	width: 100%;
	height: 100%;
	text-align: center;
	position: fixed;
	z-index: 1010; // select screen bottom bar is 1000
	top: 0;
	left: 0;
	background-color: ${colors.PURPS};
	opacity: 1;
	will-change: transform;
	animation: 3000ms slideUp linear;
	transform: translateY(-100%);

	&.in.close {
		transform: translateY(-100%);
	}
	@keyframes slideUp {
		0% {
			/* 0ms */
			opacity: 0;
			transform: translateY(50%);
		}
		10% {
			/* 300ms */
			opacity: 1;
			transform: translateY(0%);
		}
		70% {
			/* 1800ms */
			transform: translateY(0%);
		}
		80% {
			/* 2400ms */
			transform: translateY(-100%);
		}
		100% {
			/* 3000ms */
			transform: translateY(-100%);
		}
	}
`;

const PageLoaderWrapper = styled.div`
	width: 100%;
	height: 100%;
	.container {
		position: fixed;
		height: 100%;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		align-items: stretch;
	}
	.byHO {
		display: flex;
		justify-content: center;
		transform: translateY(-5px);
	}
	.logosection {
		display: flex;
		justify-content: center;
		gap: 1rem;
		transform: scale(0.8);
	}
	.by {
		transform: translateY(-5px);
		margin: 0 0.6rem;
		will-change: opacity;
		animation: bymove 0.5s forwards;
	}
	.left-dash {
		will-change: transform opacity;
		opacity: 0;
		transform-origin: right;
		animation: dashmove 1s forwards;
		animation-delay: 100ms;
		svg {
			max-height: 3rem;
			max-width: 7rem;
		}
	}
	.right-dash {
		will-change: transform opacity;
		opacity: 0;
		transform-origin: left;
		animation: dashmove 1s forwards;
		animation-delay: 100ms;
		svg {
			max-height: 3rem;
			max-width: 7rem;
		}
	}

	.logo {
		will-change: transform;
		animation: logomove 1s forwards;
		animation-delay: 400ms;
		svg {
			max-height: 3rem;
			max-width: 5.7rem;
		}
		transform: translate(7.25rem, 0);
		z-index: 1;
	}

	.text {
		will-change: transform;
		animation: textmove 1s forwards;
		animation-delay: 400ms;
		svg {
			max-height: 3rem;
			max-width: 13.5rem;
		}
		opacity: 0;
		transform: translate(-20px, 0);
		z-index: 0;
	}

	@keyframes dashmove {
		from {
			transform: scale(0);
			opacity: 0;
		}
		10% {
			transform: scale(0);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}
	@keyframes bymove {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes logomove {
		from {
			transform: translateX(7.25rem);
		}

		to {
			transform: translateX(0rem);
		}
	}
	@keyframes textmove {
		from {
			opacity: 0;
			transform: translate(-4.625rem);
		}
		20% {
			opacity: 0;
		}
		60% {
			opacity: 1;
		}

		to {
			opacity: 1;
			transform: translate(0, 0);
		}
	}
`;

const WhiteBackdrop = styled.div`
	display: block;
	width: 100%;
	height: 100vh;
	position: fixed;
	top: 0;
	left: 0;
	transform: translateY(-100%);
	background-color: ${colors.WHITE};
	opacity: 1;
	z-index: 1009;
	animation: 300ms holdBg linear;

	@keyframes holdBg {
		0% {
			transform: translateY(0%);
		}
		100% {
			transform: translateY(0%);
		}
	}
`;

type TDelayedUnmountReturn = [boolean, boolean, () => void, () => void];
const useDelayedUnmount = (
	delayTime = 500,
	defaultRender = false,
	hideCb: any,
): TDelayedUnmountReturn => {
	const [shouldRender, setShouldRender] = useState(defaultRender);
	const [isTransitioning, setIsTransitioning] = useState(false);

	const timeoutRef = useRef<null | NodeJS.Timeout>();

	useEffect(() => {
		return () => clearTimeout(timeoutRef.current ?? undefined);
	}, []);

	const showComponent = () => {
		setShouldRender(true);
	};

	const hideComponent = () => {
		setIsTransitioning(true);
		timeoutRef.current = setTimeout(() => {
			setShouldRender(false);
			setIsTransitioning(false);
			hideCb?.();
		}, delayTime);
	};

	return [shouldRender, isTransitioning, showComponent, hideComponent];
};

const removeQueryParam = (router: any, queryParamName: string) => {
	delete router.query[queryParamName];
	router.replace(
		{
			pathname: router.pathname,
			query: router.query,
		},
		undefined,
		{ shallow: true },
	);
};

export const MBBrandLoaderWrapper = ({ hasDataLoaded }: any) => {
	const router = useRouter();
	const { byHO } = router.query ?? {};

	const [shouldRenderLoader, isLoaderTransitioning, , hideLoaderComponent] =
		useDelayedUnmount(3500, !!byHO, () =>
			removeQueryParam(router, QUERY_PARAM.BY_HO),
		);

	useEffect(() => {
		if (hasDataLoaded) {
			hideLoaderComponent();
		}
	}, [hasDataLoaded]);

	return (
		<>
			<Conditional if={byHO && shouldRenderLoader}>
				<>
					<PageLoaderContainer
						className={classNames({
							open: !hasDataLoaded,
							close: hasDataLoaded,
							in: isLoaderTransitioning,
						})}
					>
						<PageLoaderWrapper>
							<HoBrandAnimation />
						</PageLoaderWrapper>
					</PageLoaderContainer>
					<WhiteBackdrop />
				</>
			</Conditional>
		</>
	);
};

const HoBrandAnimation = () => {
	return (
		<div className='container'>
			<div className='byHO'>
				<div className='left-dash'>
					<LeftDash />
				</div>
				<div className='by'>
					<ByText />
				</div>
				<div className='right-dash'>
					<RightDash />
				</div>
			</div>
			<div className='logosection'>
				<div className='logo'>
					<Blimp />
				</div>
				<div className='text'>
					<HeadoutText />
				</div>
			</div>
		</div>
	);
};

export default MBBrandLoaderWrapper;
