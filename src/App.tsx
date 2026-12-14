/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PortalAuthView } from './components/PortalAuthView';
import { StudentParentDashboard } from './components/StudentParentDashboard';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { SchoolProvider, useSchool } from './context/SchoolContext';

function PortalRouter() {
  const { session } = useSchool();

  if (!session) {
    return <PortalAuthView />;
  }

  if (session.role === 'super_admin') {
    return <SuperAdminDashboard />;
  }

  if (session.role === 'teacher') {
    return <TeacherDashboard />;
  }

  return <StudentParentDashboard />;
}

export default function App() {
  return (
    <SchoolProvider>
      <PortalRouter />
    </SchoolProvider>
  );
}
