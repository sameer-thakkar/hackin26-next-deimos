import { type ComponentPropsWithoutRef, forwardRef } from 'react';
import Link from 'next/link';

import {
	Link as EeveeLink,
	type TLinkElementTypes,
	type TLinkProps,
} from '@headout/eevee';

type LinkProps<Tag extends TLinkElementTypes> = Omit<
	TLinkProps<Tag extends 'anchor' ? typeof Link : Tag>,
	'as' | 'prefetch'
> & {
	isExternalLink?: boolean;
	as: Tag;
	nextAs?: string;
	prefetch?: ComponentPropsWithoutRef<typeof Link>['prefetch'];
};

type TNextLinkWithAsProps = ComponentPropsWithoutRef<typeof Link> & {
	nextAs?: string;
};

const NextLinkWithAs = forwardRef<HTMLAnchorElement, TNextLinkWithAsProps>(
	({ nextAs, ...props }, ref) => <Link {...props} as={nextAs} ref={ref} />,
);

NextLinkWithAs.displayName = 'NextLinkWithAs';

function LinkCTA<Tag extends TLinkElementTypes>({
	isExternalLink = false,
	as,
	href,
	nextAs,
	text,
	prefetch = false,
	...restProps
}: LinkProps<Tag>) {
	if (isExternalLink) {
		return <EeveeLink as='anchor' href={href} text={text} {...restProps} />;
	}

	if (as === 'div') {
		return <EeveeLink as='div' text={text} {...restProps} />;
	}

	if (as === 'button') {
		return <EeveeLink as='button' text={text} {...restProps} />;
	}

	if (!href) {
		return null;
	}

	const [pathname, query] = href.split('?');
	const queryParams = Object.fromEntries(new URLSearchParams(query || ''));

	return (
		<EeveeLink
			as={NextLinkWithAs}
			href={{
				// Separate pathname and query to prevent ? from being encoded as %3F
				pathname,
				query: queryParams,
			}}
			nextAs={nextAs}
			text={text}
			{...restProps}
			prefetch={prefetch}
		/>
	);
}

export default LinkCTA;
