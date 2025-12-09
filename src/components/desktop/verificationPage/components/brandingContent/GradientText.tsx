import { Fragment, useMemo } from 'react';

import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

type GradientTextProps = {
	as: 'span';
	className?: string;
	children: React.ReactNode;
};

export const GradientText = ({
	as,
	className,
	children,
}: GradientTextProps) => (
	<Text as={as} className={cx(className, css(gradientTextStyles))}>
		{children}
	</Text>
);

type GradientFormattedMessageProps = {
	message: string;
	gradientClassName?: string;
};

const gradientTokenPattern = /(<gradient>.*?<\/gradient>)/g;
const gradientTagRegex = /<\/?gradient>/g;

export const GradientFormattedMessage = ({
	message,
	gradientClassName,
}: GradientFormattedMessageProps) => {
	const segments = useMemo(
		() => message.split(gradientTokenPattern).filter(Boolean),
		[message],
	);

	return (
		<>
			{segments.map((segment, index) => {
				const isGradientSegment = segment.startsWith('<gradient>');

				if (isGradientSegment) {
					const content = segment.replace(gradientTagRegex, '');
					return (
						<GradientText
							key={`gradient-segment-${index}`}
							as='span'
							className={gradientClassName}
						>
							{content}
						</GradientText>
					);
				}

				return (
					<Fragment key={`text-segment-${index}`}>{segment}</Fragment>
				);
			})}
		</>
	);
};

// Gradient text styles using raw CSS
const gradientTextStyles = css.raw({
	background: 'linear-gradient(90deg, #6600cc 0%, #890343 100%)',
	// @ts-expect-error - backgroundClip: text is valid CSS but not in the type definition
	backgroundClip: 'text',
	WebkitBackgroundClip: 'text',
	WebkitTextFillColor: 'transparent',
	color: '#6600cc', // Fallback
});
