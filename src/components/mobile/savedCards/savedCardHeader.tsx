import Link from 'next/link';
import Router from 'next/router';
// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { Icon, Text } from '@headout/eevee';
import HelpIconSvg from '@headout/onix/web/ui/stroke/Help';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import CustomHeader from '../customHeader';

const styles = {
	headerText: css({
		fontWeight: 'font.weight.500',
		fontSize: 'font.size.15',
		lineHeight: 'lh.20',
		letterSpacing: 'ls.6',
	}),
};

export const SavedCardHeader = () => {
	const intl = useIntlAdapter();
	return (
		<MobileViewHeader showHelpLink={true}>
			<Text className={styles.headerText}>
				{intl.t('SAVED_CARDS.TITLE')}
			</Text>
		</MobileViewHeader>
	);
};

const HeaderWrapper = styled.div`
	display: flex;
	align-items: center;
	width: 100%;
	justify-content: center;
	.header-chat-button {
		position: absolute;
		text-decoration: none;
		line-height: 0.625rem;
		z-index: 999;
		height: 1.25rem;
		width: 1.25rem;
		top: 1rem;
		right: 1.5rem;
	}
`;

interface MobileViewHeaderProps {
	showHelpLink?: boolean;
	children: React.ReactNode;
}

const MobileViewHeader = ({
	showHelpLink = false,
	children,
}: MobileViewHeaderProps) => {
	return (
		<CustomHeader onSVGClick={() => Router.back()}>
			<HeaderWrapper data-qa-marker='saved-cards-header'>
				{children}
				<Conditional if={showHelpLink}>
					<Link
						prefetch={false}
						href={'/help/'}
						passHref
						className='header-chat-button'
						onClick={() => {}}
					>
						<Icon
							svg={HelpIconSvg}
							aria-label='Help'
							width={20}
							height={20}
						/>
					</Link>
				</Conditional>
			</HeaderWrapper>
		</CustomHeader>
	);
};
