import React from 'react';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

export type TWithZustandStoreProps<TSelected = TStoreState> = {
	zState: TSelected;
};

type TWithZustandStoreOptions<TSelected> = {
	/**
	 * Single selector function to pick specific state slices.
	 * If not provided, passes the entire state.
	 *
	 * @example
	 * // Subscribe to multiple state slices
	 * selector: (state) => ({
	 *   productMeetingPointDetails: state.productMeetingPointDetails,
	 *   products: state.products,
	 *   user: state.user,
	 * })
	 */
	selector?: (state: TStoreState) => TSelected;
};

/**
 * Higher-Order Component (HOC) that injects Zustand store state into class components.
 *
 * Provides one prop to the wrapped component:
 * - `zState`: The selected state that triggers re-renders on changes (reactive)
 *
 * To access the store instance for calling actions, use `useZStoreInstance()` hook directly
 * in functional components or create a helper that accesses the store instance.
 *
 * @template P - The component's original props
 * @template TSelected - The shape of the selected state (defaults to entire TStoreState)
 *
 * @param Component - The React component to wrap
 * @param options - Optional configuration object
 * @param options.selector - Function to select specific state slices. If omitted, provides entire state.
 *
 * @returns A new component with Zustand state injected as props
 *
 * @example
 * // Single state slice
 * const MyComponentWithStore = withZustandStore(MyComponent, {
 *   selector: (state) => state.productMeetingPointDetails
 * });
 *
 * @example
 * // Multiple state slices (recommended for better performance)
 * type MySelectedState = {
 *   productMeetingPointDetails: TStoreState['productMeetingPointDetails'];
 *   products: TStoreState['products'];
 * };
 *
 * const MyComponentWithStore = withZustandStore<
 *   Omit<MyComponentProps, keyof TWithZustandStoreProps<MySelectedState>>,
 *   MySelectedState
 * >(MyComponent, {
 *   selector: (state) => ({
 *     productMeetingPointDetails: state.productMeetingPointDetails,
 *     products: state.products,
 *   })
 * });
 *
 * // In component:
 * componentDidMount() {
 *   const { zState } = this.props;
 *
 *   // Access reactive state (triggers re-renders on change)
 *   const { productMeetingPointDetails, products } = zState;
 *
 *   // To call actions, use useZStoreInstance() in a functional wrapper
 *   // or access the store instance through a helper function
 * }
 */
export const withZustandStore = <P extends object, TSelected = TStoreState>(
	Component: React.ComponentType<P & TWithZustandStoreProps<TSelected>>,
	options?: TWithZustandStoreOptions<TSelected>,
) => {
	const WrappedComponent = (props: P) => {
		// Use selector if provided, otherwise use entire state
		// The selector can return multiple state slices in a single object
		const zState = useZStore(
			options?.selector || (state => state as TSelected),
		);

		return <Component {...props} zState={zState} />;
	};

	WrappedComponent.displayName = `withZustandStore(${
		Component.displayName || Component.name || 'Component'
	})`;

	return WrappedComponent;
};
