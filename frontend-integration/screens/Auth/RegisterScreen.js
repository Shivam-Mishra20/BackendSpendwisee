// ─────────────────────────────────────────────────────────────────────────────
// COPY TO: src/screens/Auth/RegisterScreen.js  in your Expo project
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleRegister = async () => {
    if (!name.trim())         return Alert.alert('Error', 'Name is required.');
    if (!email.trim())        return Alert.alert('Error', 'Email is required.');
    if (password.length < 8)  return Alert.alert('Error', 'Password needs at least 8 characters.');
    if (!/[A-Z]/.test(password)) return Alert.alert('Error', 'Password needs an uppercase letter.');
    if (!/\d/.test(password))    return Alert.alert('Error', 'Password needs a number.');
    if (password !== confirm)    return Alert.alert('Error', 'Passwords do not match.');

    setLoading(true);
    try {
      await register(name.trim(), email.trim().toLowerCase(), password);
    } catch (e) {
      Alert.alert('Registration Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, value, onChange, keyboard = 'default', secure = false, placeholder, error }) => (
    <View>
      <Text style={S.label}>{label}</Text>
      <TextInput
        style={[S.input, error && { borderColor: '#FF5A7A' }]}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboard}
        autoCapitalize={keyboard === 'email-address' ? 'none' : 'words'}
        autoCorrect={false}
        secureTextEntry={secure && !showPass}
        placeholder={placeholder}
        placeholderTextColor="#454560"
      />
    </View>
  );

  return (
    <SafeAreaView style={S.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={S.scroll} keyboardShouldPersistTaps="handled">

          <View style={S.logo}>
            <Text style={S.logoSymbol}>₹</Text>
            <Text style={S.logoName}>SpendWise</Text>
            <Text style={S.logoSub}>Create your account</Text>
          </View>

          <View style={S.card}>
            <Text style={S.cardTitle}>Get started</Text>

            <Field label="Full Name"        value={name}     onChange={setName}     placeholder="Rahul Sharma" />
            <Field label="Email"            value={email}    onChange={setEmail}    placeholder="you@example.com" keyboard="email-address" />
            <Field label="Password"         value={password} onChange={setPassword} placeholder="Min 8 chars, 1 upper, 1 number" secure />
            <Field label="Confirm Password" value={confirm}  onChange={setConfirm}  placeholder="Repeat password" secure
                   error={confirm && password !== confirm} />

            <TouchableOpacity
              style={[S.btn, loading && { opacity: 0.6 }]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#FFF" />
                : <Text style={S.btnTxt}>Create Account</Text>
              }
            </TouchableOpacity>

            {/* Show/hide password toggle */}
            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={S.toggleWrap}>
              <Text style={S.toggleTxt}>{showPass ? '🙈 Hide passwords' : '👁 Show passwords'}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={S.switch}>
              <Text style={S.switchTxt}>
                Have an account? <Text style={S.switchLink}>Log In</Text>
              </Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#07070E' },
  scroll:     { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo:       { alignItems: 'center', marginBottom: 32 },
  logoSymbol: { fontSize: 52, color: '#4F6EF7', fontWeight: '800' },
  logoName:   { fontSize: 30, fontWeight: '800', color: '#E8E8FF', letterSpacing: -0.5, marginTop: 6 },
  logoSub:    { fontSize: 13, color: '#454560', marginTop: 4 },
  card:       { backgroundColor: '#111120', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#222238' },
  cardTitle:  { fontSize: 20, fontWeight: '700', color: '#E8E8FF', marginBottom: 16 },
  label:      { fontSize: 12, fontWeight: '600', color: '#9090B8', marginBottom: 6, letterSpacing: 0.5, marginTop: 14 },
  input:      {
    backgroundColor: '#07070E', borderRadius: 12, borderWidth: 1,
    borderColor: '#222238', color: '#E8E8FF', fontSize: 15,
    paddingHorizontal: 14, paddingVertical: 13,
  },
  btn:        {
    backgroundColor: '#4F6EF7', borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 22,
  },
  btnTxt:     { color: '#FFF', fontSize: 16, fontWeight: '700' },
  toggleWrap: { alignItems: 'center', marginTop: 12 },
  toggleTxt:  { color: '#9090B8', fontSize: 13 },
  switch:     { alignItems: 'center', marginTop: 14 },
  switchTxt:  { color: '#9090B8', fontSize: 13 },
  switchLink: { color: '#4F6EF7', fontWeight: '700' },
});
