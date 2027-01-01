import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { createDefaultState } from '../data/defaultPlans';
import { DashboardView } from './DashboardView';
import { saveState, STORAGE_KEY } from '../lib/storage';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
});

function setup() {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 1, 12));
  const state = createDefaultState();
  state.calendarEvents = [
    {
      id: 'today',
      date: '2027-01-01',
      title: 'Bieg',
      category: 'sprawnosc',
      formation: 'both',
      done: false,
    },
    {
      id: 'past',
      date: '2026-12-30',
      title: 'Fiszki',
      category: 'wiedza',
      formation: 'sg',
      done: false,
    },
  ];
  const props = {
    state,
    onNavigate: vi.fn(),
    onTrain: vi.fn(),
    onSwitchPlan: vi.fn(),
    onToggleEvent: vi.fn(),
    onToggleMilestone: vi.fn(),
    rescheduleNotice: null,
    onUndoReschedule: vi.fn(),
    onShiftToPlanB: vi.fn(),
    onStartQuickSession: vi.fn(),
  };
  return props;
}

it('shows due and overdue events and routes completion to the calendar', () => {
  const props = setup();
  render(<DashboardView {...props} />);
  fireEvent.click(screen.getByText('Bieg'));
  expect(props.onToggleEvent).toHaveBeenCalledWith('today');
  expect(screen.getByText('Fiszki')).toBeTruthy();
  fireEvent.click(screen.getByText('Szybka powtórka'));
  expect(props.onStartQuickSession).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByText('Trening sprawnościowy'));
  expect(props.onTrain).toHaveBeenCalledOnce();
});

it('filters SG tasks and selects the next police intake', () => {
  const props = setup();
  props.state.profile.activeFormation = 'policja';
  render(<DashboardView {...props} />);
  expect(screen.queryByText('Fiszki')).toBeNull();
  expect(screen.getByText('15 czerwca 2027')).toBeTruthy();
});

it('keeps v1 storage intact', () => {
  const legacy = 'rekrutacja_sg_ksp_2027_state';
  localStorage.setItem(legacy, 'v1');
  saveState(createDefaultState());
  expect(localStorage.getItem(legacy)).toBe('v1');
  expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();
});
