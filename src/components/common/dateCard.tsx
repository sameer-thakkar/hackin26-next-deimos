import { useEffect, useState } from 'react';

import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

const placeholder = (isVisible: boolean) =>
	css({
		position: 'absolute',
		zIndex: 1,
		width: '3.5rem',
		height: '4.5rem',
		backgroundColor: 'semantic.surface.light.grey.3',
		borderRadius: '10px',
		border: '1px solid',
		borderColor: 'core.grey.300',
		transition: 'opacity 0.3s ease',
		display: isVisible ? 'flex' : 'none',
	});

const contentContainer = (isVisible: boolean) =>
	css({
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'space-between',
		border: '1px solid',
		borderColor: 'core.grey.300',
		borderRadius: '10px',
		width: '3.5rem',
		height: '4.5rem',
		backgroundColor: 'core.primary.white',
		paddingTop: 'space.4',
		overflow: 'hidden',
		opacity: isVisible ? 1 : 0,
		transform: isVisible ? 'scaleY(1)' : 'scaleY(0)',
		transformOrigin: 'top',
		transition:
			'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease',

		'& > p': {
			width: '100%',
			textAlign: 'center',
		},
	});

const dayClass = css({
	backgroundColor: 'semantic.surface.light.grey.2',
	paddingBottom: 'space.4',
});

const container = css({
	position: 'relative',
});

const placeholderWithContent = cx(
	placeholder(true),
	css({
		position: 'relative !important',
		zIndex: 'revert !important',
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
	}),
);

const ANIMATION_TRIGGER_DELAY = 200;

export const DateCard = ({
	date,
	month,
	day,
	triggerAnimation,
}: {
	date: string;
	month: string;
	day: string;
	triggerAnimation: boolean;
}) => {
	const [isVisible, setIsVisible] = useState(!triggerAnimation);

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>;
		if (triggerAnimation) {
			timer = setTimeout(() => {
				setIsVisible(true);
			}, ANIMATION_TRIGGER_DELAY);
		}

		return () => clearTimeout(timer);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div className={container}>
			<div className={placeholder(!isVisible)} />
			<div className={contentContainer(isVisible)}>
				<Text
					textStyle='Semantics/UI Label/Regular (Heavy)'
					color='core.warningred.700'
				>
					{month}
				</Text>
				<Text
					textStyle='Semantics/Heading/Medium'
					color='semantic.text.grey.1'
				>
					{date}
				</Text>
				<Text
					textStyle='Semantics/UI Label/Small'
					color='semantic.text.grey.3'
					className={dayClass}
				>
					{day}
				</Text>
			</div>
		</div>
	);
};

export const PlaceholderDateCard = () => {
	return (
		<div className={placeholderWithContent}>
			<Text textStyle='Semantics/Heading/Medium' color='core.grey.600'>
				-
			</Text>
		</div>
	);
};
