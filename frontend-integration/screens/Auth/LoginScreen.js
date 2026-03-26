// ─────────────────────────────────────────────────────────────────────────────
// COPY TO: src/screens/Auth/LoginScreen.js  in your Expo project
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      return Alert.alert('Error', 'Please fill in all fields.');
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      // Navigation is handled automatically by RootNavigator watching isAuthenticated
    } catch (e) {
      Alert.alert('Login Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={S.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={S.scroll} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={S.logo}>
            <Text style={S.logoSymbol}>₹</Text>
            <Text style={S.logoName}>SpendWise</Text>
            <Text style={S.logoSub}>Personal Finance · India</Text>
          </View>

          {/* Card */}
          <View style={S.card}>
            <Text style={S.cardTitle}>Welcome back</Text>

            <Text style={S.label}>Email</Text>
            <TextInput
              style={S.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="you@example.com"
              placeholderTextColor="#454560"
            />

            <Text style={S.label}>Password</Text>
            <View style={S.row}>
              <TextInput
                style={[S.input, { flex: 1, marginBottom: 0 }]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                placeholder="Your password"
                placeholderTextColor="#454560"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={S.eyeBtn}>
                <Text style={S.eyeTxt}>{showPass ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[S.btn, loading && { opacity: 0.6 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#FFF" />
                : <Text style={S.btnTxt}>Log In</Text>
              }
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Register')} style={S.switch}>
              <Text style={S.switchTxt}>
                No account? <Text style={S.switchLink}>Sign Up</Text>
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
  logo:       { alignItems: 'center', marginBottom: 36 },
  logoSymbol: { fontSize: 52, color: '#4F6EF7', fontWeight: '800' },
  logoName:   { fontSize: 30, fontWeight: '800', color: '#E8E8FF', letterSpacing: -0.5, marginTop: 6 },
  logoSub:    { fontSize: 13, color: '#454560', marginTop: 4 },
  card:       { backgroundColor: '#111120', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#222238' },
  cardTitle:  { fontSize: 20, fontWeight: '700', color: '#E8E8FF', marginBottom: 22 },
  label:      { fontSize: 12, fontWeight: '600', color: '#9090B8', marginBottom: 6, letterSpacing: 0.5, marginTop: 12 },
  input:      {
    backgroundColor: '#07070E', borderRadius: 12, borderWidth: 1,
    borderColor: '#222238', color: '#E8E8FF', fontSize: 15,
    paddingHorizontal: 14, paddingVertical: 13, marginBottom: 4,
  },
  row:        { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  eyeBtn:     { paddingHorizontal: 14 },
  eyeTxt:     { color: '#4F6EF7', fontSize: 13, fontWeight: '600' },
  btn:        {
    backgroundColor: '#4F6EF7', borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 20,
  },
  btnTxt:     { color: '#FFF', fontSize: 16, fontWeight: '700' },
  switch:     { alignItems: 'center', marginTop: 18 },
  switchTxt:  { color: '#9090B8', fontSize: 13 },
  switchLink: { color: '#4F6EF7', fontWeight: '700' },
});
