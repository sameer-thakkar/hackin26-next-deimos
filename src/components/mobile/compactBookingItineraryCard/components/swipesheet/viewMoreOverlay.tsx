/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { PointerDown, PointerUp } from 'Assets/svg/checkout/pointerIcon';

import { strings } from 'Constants/strings';

const Layout = styled.div<{ $showViewMore: boolean }>`
	position: absolute;
	z-index: 1;
	width: 100%;
	bottom: ${({ $showViewMore }) => ($showViewMore ? '60px' : '131px')};
`;

const buttonRootStyles = css.raw({
	width: 'max-content',
	margin: 'auto',
});

export const ViewMoreOverlay = ({
	showViewMore,
	showViewLess,
	scrollToTopOfContainer,
	scrollToBottomOfContainer,
}: {
	showViewMore: boolean;
	showViewLess: boolean;
	scrollToTopOfContainer: () => void;
	scrollToBottomOfContainer: () => void;
}) => {
	const handleClick = () => {
		if (showViewMore) {
			scrollToBottomOfContainer();
		} else {
			scrollToTopOfContainer();
		}
	};

	return (
		<Layout $showViewMore={showViewMore}>
			<Button
				as={'button'}
				size={'small'}
				variant={'tertiary'}
				icon={
					showViewMore ? (
						<PointerDown width={'0.75rem'} height={'0.75rem'} />
					) : showViewLess ? (
						<PointerUp width={'0.75rem'} height={'0.75rem'} />
					) : null
				}
				primaryText={
					strings.MWEB_CHECKOUT_PAGE.VIEW_MORE
						? strings.MWEB_CHECKOUT_PAGE.VIEW_MORE
						: showViewLess
						? strings.MWEB_CHECKOUT_PAGE.VIEW_LESS
						: null
				}
				onClick={handleClick}
				overrideStyles={{ root: buttonRootStyles }}
				data-qa-marker={
					showViewLess ? 'view-less-button' : 'view-more-button'
				}
				data-qa-id={
					showViewLess ? 'view-less-button' : 'view-more-button'
				}
			/>
		</Layout>
	);
};
