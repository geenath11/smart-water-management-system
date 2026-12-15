
import 'dart:async';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';

import '../../data/user_service.dart';
import '../../domain/user_model.dart';

class AuthProvider extends ChangeNotifier {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final UserService _userService = UserService();

  StreamSubscription<User?>? _authSubscription;

  UserModel? _user;
  bool _isLoading = true;
  String? _errorMessage;

  UserModel? get user => _user;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _user != null;
  String? get errorMessage => _errorMessage;

  AuthProvider() {
    _authSubscription = _auth.authStateChanges().listen(
      _handleAuthStateChanged,
    );
  }

  Future<void> _handleAuthStateChanged(
      User? firebaseUser,
      ) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    if (firebaseUser == null) {
      _user = null;
      _isLoading = false;
      notifyListeners();
      return;
    }

    try {
      final profile = await _userService.getUserProfile(
        firebaseUser.uid,
      );

      if (profile == null) {
        throw Exception('User profile not found.');
      }

      final user = UserModel.fromMap(
        firebaseUser.uid,
        profile,
      );

      const allowedRoles = {
        'admin',
        'management',
        'maintenance',
        'supervisor',
      };

      if (!user.isActive ||
          !allowedRoles.contains(user.role)) {
        throw Exception('Account is inactive or invalid.');
      }

      // Make sure the same account is still signed in.
      if (_auth.currentUser?.uid == firebaseUser.uid) {
        _user = user;
      }
    } catch (e) {
      _user = null;
      _errorMessage = 'Unable to load your account profile.';

      if (_auth.currentUser?.uid == firebaseUser.uid) {
        await _auth.signOut();
      }
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<void> logout() async {
    await _auth.signOut();
  }

  @override
  void dispose() {
    _authSubscription?.cancel();
    super.dispose();
  }
}
