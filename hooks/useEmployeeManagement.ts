import { useState } from 'react';
import { API_URL } from '../config/env';
import { User } from '../models/Users';

export const useEmployeeManagement = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addEmployee = async (employeeData: Omit<User, 'id'>): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      // First, create the Firebase user
      const firebaseResponse = await fetch(`${API_URL}/users/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: employeeData.name,
          email: employeeData.email,
          role: employeeData.role || 'user',
          profilePic: employeeData.profilePic || '',
        }),
      });

      if (!firebaseResponse.ok) {
        const data = await firebaseResponse.json();
        throw new Error(data.error || 'Failed to create Firebase user');
      }

      const { user } = await firebaseResponse.json();
      
      // Now update the user with password if provided
      if (employeeData.password) {
        const updateResponse = await fetch(`${API_URL}/users/${user.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            password: employeeData.password,
          }),
        });

        if (!updateResponse.ok) {
          const data = await updateResponse.json();
          throw new Error(data.error || 'Failed to set password');
        }
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add employee');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateEmployee = async (id: string, employeeData: Partial<User>): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/manager/employees/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(employeeData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update employee');
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update employee');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteEmployee = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/manager/employees/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete employee');
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete employee');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    addEmployee,
    updateEmployee,
    deleteEmployee,
  };
}; 