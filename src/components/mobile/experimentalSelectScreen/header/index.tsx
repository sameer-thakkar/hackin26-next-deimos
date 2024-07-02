import React, { memo, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { BookingStateContext } from 'Components/desktop/bookingItineraryCard/hooks/BookingStateContext';
import { Navbar } from 'Components/mobile/bookingItineraryCard/components/navbar';

import { HeaderCheveron } from 'Assets/svg/headerCheveron';

import { useVariantCard } from 'Contexts/variantContext';
import { getProduct } from 'Utils/stateUtils';

import { HeaderWrapper, WhiteHeader } from './styles';

export const SelectPageHeader: React.FC = memo(() => {
	const [showHeader, setShowHeader] = useState(false);
	const headerWrapperRef = useRef<HTMLDivElement>(null);

	const { tgid } = useVariantCard();
	const { imageUploads, name } = useSelector(state =>
		getProduct(state, tgid),
	);

	const router = useRouter();

	const imageUrl: string = imageUploads[0]?.url;

	useEffect(() => {
		const handleScroll = () => {
			if (headerWrapperRef.current) {
				const { bottom } =
					headerWrapperRef.current.getBoundingClientRect();
				setShowHeader(bottom < 56);
			}
		};

		window.addEventListener('scroll', handleScroll);
		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	return (
		<BookingStateContext>
			<>
				<WhiteHeader $showHeader={showHeader}>
					<Navbar title={name} isTransparent={false} />
				</WhiteHeader>

				<HeaderWrapper ref={headerWrapperRef} $imageUrl={imageUrl}>
					{!showHeader && (
						<>
							<button onClick={() => router.back()}>
								<HeaderCheveron />
							</button>
							<div className='page-title'>{name}</div>
						</>
					)}
				</HeaderWrapper>
			</>
		</BookingStateContext>
	);
});

SelectPageHeader.displayName = 'Select Page Header';
