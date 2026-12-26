import type { ComponentType } from 'react';
import type { ComponentRenderProps } from '../../types/sdui';
import { Form } from '../core/Form';
import { Input } from '../core/Input';
import { Select } from '../core/Select';
import { Checkbox } from '../core/Checkbox';
import { Table } from '../core/Table';
import { Button } from '../core/Button';
import { Text } from '../core/Text';
import { Page } from '../core/Page';
import { Modal } from '../core/Modal';
import { ConfirmModal } from '../core/ConfirmModal';
import { Textarea } from '../core/Textarea';
import { Dropdown } from '../core/Dropdown';
import { Listbox } from '../core/Listbox';
import { ProgressBar } from '../core/ProgressBar';
import { Layout } from '../core/Layout';
import { Navbar } from '../core/Navbar';
import { NavItem } from '../core/NavItem';
import { Pagination } from '../core/Pagination';

export const componentRegistry: Record<string, ComponentType<ComponentRenderProps>> = {
  PAGE: Page,
  FORM: Form,
  INPUT: Input,
  TEXTAREA: Textarea,
  SELECT: Select,
  CHECKBOX: Checkbox,
  TABLE: Table,
  BUTTON: Button,
  TEXT: Text,
  MODAL: Modal,
  CONFIRM_MODAL: ConfirmModal,
  DROPDOWN: Dropdown,
  LISTBOX: Listbox,
  PROGRESS_BAR: ProgressBar,
  LAYOUT: Layout,
  NAVBAR: Navbar,
  NAV_ITEM: NavItem,
  PAGINATION: Pagination,
};
