const PROFILE_KEY = 'split_user_profile';

export const getProfile = () => {
  const data = localStorage.getItem(PROFILE_KEY);
  return data ? JSON.parse(data) : null;
};

export const saveProfile = (name) => {
  const profile = { name };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  return profile;
};

export const clearProfile = () => {
  localStorage.removeItem(PROFILE_KEY);
};
