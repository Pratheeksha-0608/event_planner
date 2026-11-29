import { Component } from 'react';
import styles from '../../styles/ui.module.css';
import EmptyState from './EmptyState';

/**
 * CLASS COMPONENT example (Unit II / III).
 * Error boundaries can only be written as classes, so this is the one class in the app.
 * Everything else is a functional component.
 *
 * bind(): inside a class, `this` is lost when a method is passed as a callback.
 * Binding it in the constructor keeps `this` pointing at the component instance.
 * (Arrow functions in functional components don't need this.)
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleReset = this.handleReset.bind(this); // <-- bind() demonstration
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('UI crashed:', error, info.componentStack);
  }

  handleReset() {
    this.setState({ hasError: false });
    window.location.assign('/');
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.boundary}>
          <EmptyState icon="alert" tone="error" title="Something broke on this screen" message="Reload the app to continue. Your events are safe in the database.">
            <button className="btn btnPrimary" onClick={this.handleReset}>Back to dashboard</button>
          </EmptyState>
        </div>
      );
    }
    return this.props.children;
  }
}
