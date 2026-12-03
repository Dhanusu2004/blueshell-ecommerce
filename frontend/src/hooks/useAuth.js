import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser, logoutUser, fetchMe, updateUser, changePassword } from '../features/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, token, loading, error } = useSelector((state) => state.auth);

  const login = (credentials) => dispatch(loginUser(credentials));
  const register = (userData) => dispatch(registerUser(userData));
  const logout = () => dispatch(logoutUser());
  const me = () => dispatch(fetchMe());
  const update = (userData) => dispatch(updateUser(userData));
  const changePassword = (data) => dispatch(changePassword(data));

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    me,
    update,
    changePassword,
  };
};
