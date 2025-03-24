import { useEffect, useState } from 'react';
import type { UseRiveParameters } from '@rive-app/react-canvas';
import { useRive as useRiveHook } from '@rive-app/react-canvas';

enum RiveState {
	initial = 0,
	error = 1,
	ready = 2,
}

export const useRive = (params: UseRiveParameters) => {
	const [riveState, setRiveState] = useState(RiveState.initial);

	const { RiveComponent, rive } = useRiveHook({
		...params,
		onLoadError: ev => {
			setRiveState(RiveState.error);
			if (params?.onLoadError) params.onLoadError(ev);
		},
	});

	useEffect(() => {
		setRiveState(prevState =>
			prevState !== RiveState.error ? RiveState.ready : RiveState.error,
		);
	}, []);

	return {
		RiveComponent,
		rive,
		isLoading: riveState !== RiveState.ready,
		isError: riveState === RiveState.error,
	};
};
