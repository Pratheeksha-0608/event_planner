import { useRef, useState } from 'react';
import styles from '../../styles/occasions.module.css';
import { getErrorMessage, getFieldErrors } from '../../services/occasionApi';
import { todayKey } from '../../utils/dateHelpers';

export const CATEGORIES = ['General', 'Work', 'Study', 'Meeting', 'Personal', 'Health', 'Social', 'Travel'];

export const emptyForm = () => ({
  title: '', description: '', date: todayKey(), startTime: '09:00', endTime: '10:00',
  priority: 'Medium', status: 'Pending', category: 'General', location: '',
});

// Client-side validation: returns { fieldName: "message" }. Empty object = valid.
export function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Enter a title for the event.';
  else if (values.title.trim().length < 3) errors.title = 'Title must be at least 3 characters.';

  if (!values.date) errors.date = 'Choose a date.';
  else if (Number.isNaN(Date.parse(values.date))) errors.date = 'Enter a valid date.';

  if (!values.startTime) errors.startTime = 'Choose a start time.';
  if (!values.endTime) errors.endTime = 'Choose an end time.';
  else if (values.startTime && values.endTime <= values.startTime) errors.endTime = 'End time must be later than the start time.';
  return errors;
}

/**
 * CONTROLLED COMPONENTS: every input shows `values.<name>` from useState and
 * updates it in onChange, so React state is the single source of truth.
 * The same form serves "Add" and "Edit": the parent passes different initialValues.
 */
export default function OccasionForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save event' }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null); // useRef: used to focus the first invalid field

  // One arrow-function handler for all fields. `e` is a React SyntheticEvent.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined })); // clear message as user fixes it
  };

  const focusFirstError = (found) => {
    const firstName = Object.keys(found)[0];
    formRef.current?.querySelector(`[name="${firstName}"]`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // stops the browser from reloading the page
    setFormError('');

    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirstError(found);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ ...values, title: values.title.trim() });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      setErrors(fieldErrors);
      setFormError(getErrorMessage(err));
      if (Object.keys(fieldErrors).length) focusFirstError(fieldErrors);
      setSubmitting(false); // on success the page navigates away, so we only reset on failure
    }
  };

  // Small helper so each field repeats less markup
  const fieldClass = (name) => `${styles.input} ${errors[name] ? styles.invalid : ''}`;

  return (
    <form ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError && <div className={styles.formBanner} role="alert">{formError}</div>}

      <div className={styles.grid}>
        <div className={`${styles.field} ${styles.full}`}>
          <label className={styles.label} htmlFor="title">Event title</label>
          <input id="title" name="title" className={fieldClass('title')} value={values.title} onChange={handleChange} placeholder="e.g. Final year project review" maxLength={100} />
          {errors.title && <span className={styles.error}>{errors.title}</span>}
        </div>

        <div className={`${styles.field} ${styles.full}`}>
          <label className={styles.label} htmlFor="description">Description</label>
          <textarea id="description" name="description" className={styles.textarea} value={values.description} onChange={handleChange} placeholder="What should you remember about this event?" maxLength={1000} />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="date">Date</label>
          <input id="date" name="date" type="date" className={fieldClass('date')} value={values.date} onChange={handleChange} />
          {errors.date && <span className={styles.error}>{errors.date}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="category">Category</label>
          <select id="category" name="category" className={styles.input} value={values.category} onChange={handleChange}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="startTime">Start time</label>
          <input id="startTime" name="startTime" type="time" className={fieldClass('startTime')} value={values.startTime} onChange={handleChange} />
          {errors.startTime && <span className={styles.error}>{errors.startTime}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="endTime">End time</label>
          <input id="endTime" name="endTime" type="time" className={fieldClass('endTime')} value={values.endTime} onChange={handleChange} />
          {errors.endTime && <span className={styles.error}>{errors.endTime}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="priority">Priority</label>
          <select id="priority" name="priority" className={styles.input} value={values.priority} onChange={handleChange}>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <span className={styles.hint}>High events always appear first in lists.</span>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="status">Status</label>
          <select id="status" name="status" className={styles.input} value={values.status} onChange={handleChange}>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className={`${styles.field} ${styles.full}`}>
          <label className={styles.label} htmlFor="location">Venue or location</label>
          <input id="location" name="location" className={styles.input} value={values.location} onChange={handleChange} placeholder="e.g. Seminar Hall 2, or a meeting link" maxLength={120} />
        </div>
      </div>

      <div className={styles.formActions}>
        <button type="button" className="btn" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button type="submit" className="btn btnPrimary" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
