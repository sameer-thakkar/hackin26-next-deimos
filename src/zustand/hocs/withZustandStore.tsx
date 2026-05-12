import React from 'react';
import hoistNonReactStatics from 'hoist-non-react-statics';
import { shallow } from 'zustand/shallow';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

export type TWithZustandStoreProps<TSelected = TStoreState> = {
	zState: TSelected;
};

type TWithZustandStoreOptions<TSelected> = {
	/** Single selector function to pick the Zustand slices the component needs. */
	selector: (state: TStoreState) => TSelected;
};

/**
 * Higher-Order Component (HOC) that injects Zustand store state into class components.
 *
 * Provides one prop to the wrapped component:
 * - `zState`: The selected state that triggers re-renders on changes (reactive)
 *
 * To call actions, select them through `useZStore` in a functional wrapper and
 * pass them to the class component as props.
 *
 * @template P - The component's original props
 * @template TSelected - The shape of the selected state (defaults to entire TStoreState)
 *
 * @param Component - The React component to wrap
 * @param options - Configuration object
 * @param options.selector - Function to select the state slices the component needs.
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
 *   // To call actions, pass selected action functions from a functional wrapper
 * }
 */
export const withZustandStore = <P extends object, TSelected = TStoreState>(
	Component: React.ComponentType<P & TWithZustandStoreProps<TSelected>>,
	options: TWithZustandStoreOptions<TSelected>,
) => {
	const WrappedComponent = (props: P) => {
		const zState = useZStore(options.selector, shallow);

		return <Component {...props} zState={zState} />;
	};

	WrappedComponent.displayName = `withZustandStore(${
		Component.displayName || Component.name || 'Component'
	})`;

	return hoistNonReactStatics(WrappedComponent, Component);
};
