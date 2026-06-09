import dynamic from 'next/dynamic';
import type { NextRouter } from 'next/router';
import { withRouter } from 'next/router';

import { Box, Text } from '@headout/eevee';
import { sva } from '@headout/pixie/css';

import {
	CustomerSupportMobile,
	FeatureMediaMobile,
	HappyCustomersMobile,
} from 'Assets/svg/trust';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getCurrentLanguageCode,
	getDomainConfig,
	getGuestCount,
} from 'Utils/stateUtils';
import { doesCurrentRouteIncludeString } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { FALLBACK_GUEST_COUNT } from 'Constants/constants';

const TrustpilotWidget = dynamic(
	() =>
		import(
			/* webpackChunkName: "TrustpilotWidget" */ 'Containers/common/TrustpilotWidget'
		),
	{
		ssr: false,
	},
);

const whyHeadoutStripStyles = sva({
	slots: [
		'root',
		'title',
		'content',
		'whyBlock',
		'blockTitle',
		'blockDescription',
		'blockSvg',
		'trustpilotContainer',
	],
	base: {
		root: {
			marginBlock: 'space.48',
			marginInline: 'space.24',
		},
		title: {
			textStyle: 'heading.regular',
			color: 'semantic.text.grey.2',
		},
		content: {
			display: 'flex',
			flexWrap: 'wrap',
			marginTop: 'space.24',
			justifyContent: 'space-between',
		},
		whyBlock: {
			width: '[calc(50vw - 2rem)]',
			marginBottom: '[1.75rem]',
		},
		blockTitle: {
			textStyle: 'subheading.regular',
			marginTop: 'space.12',
			marginBottom: 'space.4',
			display: 'block',
			color: 'semantic.text.grey.2',
		},
		blockDescription: {
			textStyle: 'para.small',
			color: 'semantic.text.grey.3',
		},
		blockSvg: {
			marginBottom: 'space.12',
			height: '[3.75rem]',
		},
		trustpilotContainer: {
			width: '[calc(50vw - 2rem)]',
			display: 'flex',
		},
	},
	variants: {
		variant: {
			collectionsPage: {
				root: {
					marginTop: '0',
					marginBottom: 'space.48',
					marginInline: 'space.16',
				},
			},
		},
	},
});

type WhyHeadoutStripOwnProps = {
	variant?: 'collectionsPage';
};

type WhyHeadoutStripProps = WhyHeadoutStripOwnProps & {
	showWhyHeadoutBlock?: boolean;
	router: NextRouter;
};
const WhyHeadoutStrip = ({
	router: location,
	showWhyHeadoutBlock,
	variant,
}: WhyHeadoutStripProps) => {
	const intl = useIntlAdapter();
	const lang = useAppSelector(state => {
		return getCurrentLanguageCode(state);
	});

	const guestCount = useAppSelector(state => {
		return getGuestCount(state);
	});

	const shouldHideStrip = () => {
		const isConfirmationPage = doesCurrentRouteIncludeString(
			'confirmation',
			location,
		);

		if (isConfirmationPage) {
			return false;
		}

		return !showWhyHeadoutBlock;
	};

	if (shouldHideStrip()) {
		return null;
	}

	const itemsMobile =
		intl.getMessage<Array<{ title: string; description: string }>>(
			'GWHS_ITEMS_MOBILE',
		);
	const itemsDesktop =
		intl.getMessage<Array<{ title: string; description: string }>>(
			'GWHS_ITEMS_DESKTOP',
		);

	const totalServed =
		guestCount === FALLBACK_GUEST_COUNT
			? FALLBACK_GUEST_COUNT
			: Math.floor(guestCount / 1e6);

	const styles = whyHeadoutStripStyles({ variant });

	const getSvg = (svg: any) => {
		if (svg === 'happy-customers-mobile')
			return (
				<HappyCustomersMobile
					className={styles.blockSvg}
					aria-label='Happy customers icon'
					role='img'
				/>
			);
		else if (svg === 'feature-media-mobile')
			return (
				<FeatureMediaMobile
					className={styles.blockSvg}
					aria-label='TechCrunch and Apple logo'
					role='img'
				/>
			);
		else
			return (
				<CustomerSupportMobile
					className={styles.blockSvg}
					aria-label='24x7 Help Center icon'
					role='img'
				/>
			);
	};

	const getWhyBlock = (svg: any, title: any, description: any) => (
		<Box className={styles.whyBlock}>
			{getSvg(svg)}
			<Text as='p' className={styles.blockTitle}>
				{title}
			</Text>
			<Text as='span' className={styles.blockDescription}>
				{description}
			</Text>
		</Box>
	);

	return (
		<Box className={styles.root}>
			<Text as='h2' className={styles.title}>
				{intl.formatMessage('GWHS_TITLE_DESKTOP', totalServed)}
			</Text>
			<Box className={styles.content}>
				<Box className={styles.trustpilotContainer}>
					<TrustpilotWidget
						height='94px'
						lang={lang}
						isDesktop={false}
						subText={intl.t('TRUSTPILOT_WIDGET_CAPTION_MOBILE')}
					/>
				</Box>
				{getWhyBlock(
					'happy-customers-mobile',
					intl.formatString(itemsMobile[0].title, totalServed),
					itemsMobile[0].description,
				)}
				{getWhyBlock(
					'feature-media-mobile',
					itemsMobile[2].title,
					itemsMobile[2].description,
				)}
				{getWhyBlock(
					'customer-support-mobile',
					itemsDesktop[3].title,
					itemsDesktop[3].description,
				)}
			</Box>
		</Box>
	);
};

const mapStateToProps = (state: any) => ({
	showWhyHeadoutBlock: getDomainConfig(state)?.['showWhyHeadoutBlock'],
});

const createWhyHeadoutStrip = (comp: any) => (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const Inner = comp;
	return <Inner {...ownProps} {...stateProps} />;
};

export default withRouter(
	createWhyHeadoutStrip(WhyHeadoutStrip) as any,
) as React.ComponentType<WhyHeadoutStripOwnProps>;
