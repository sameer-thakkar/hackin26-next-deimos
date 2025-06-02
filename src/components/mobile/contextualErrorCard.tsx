import React from 'react';

import { Button, Icon } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import AlertTriangle from '@headout/onix/web/ui/stroke/AlertTriangle';
import { css } from '@headout/pixie/css';

import GenericDrawer from 'Containers/mobile/genericDrawer';

type Props = {
	title?: string;
	description?: string;
	ctaText?: string;
	onClickCta?: (...args: any[]) => any;
	showCta?: boolean;
};

const descriptionWrapper = css({
	textStyle: 'Semantics/Para/Regular',
});

const titleWrapper = css({
	textStyle: 'Semantics/Heading/Small',
	marginBottom: 'space.6',
});

const contentWrapper = css({
	padding: 'space.24',
	textAlign: 'center',
});

const iconContainer = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	marginBottom: 'space.12',
});

class ContextualErrorCard extends React.Component<Props> {
	componentWillUnmount() {
		window.document.body.className = window.document.body.className.replace(
			/(?:\soverflow-hidden|overflow-hidden\s|^overflow-hidden)/,
			'',
		);
	}

	render() {
		const { title, description, showCta, onClickCta, ctaText } = this.props;
		return (
			<GenericDrawer
				cta={
					<Conditional if={showCta || false}>
						<Button
							as='button'
							btnType='primary'
							onClick={onClickCta}
							primaryText={ctaText as string}
							secondaryText=''
							size='medium'
							state='default'
							variant='primary'
						/>
					</Conditional>
				}
			>
				<div className={contentWrapper}>
					<div className={iconContainer}>
						<Icon
							height={44}
							svg={AlertTriangle}
							width={44}
							className={css({
								color: 'core.warningred.600',
							})}
						/>
					</div>
					<div className='right'>
						<div className={titleWrapper}>{title}</div>
						<div className={descriptionWrapper}>{description}</div>
					</div>
				</div>
			</GenericDrawer>
		);
	}
}

export default ContextualErrorCard;
