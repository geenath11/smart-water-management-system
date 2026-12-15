
class UserModel {
  final String uid;
  final String displayName;
  final String email;
  final String role;
  final bool isActive;

  const UserModel({
    required this.uid,
    required this.displayName,
    required this.email,
    required this.role,
    required this.isActive,
  });

  factory UserModel.fromMap(
      String uid,
      Map<String, dynamic> data,
      ) {
    return UserModel(
      uid: uid,
      displayName: data['displayName'] ?? '',
      email: data['email'] ?? '',
      role: data['role'] ?? '',
      isActive: data['isActive'] == true,
    );
  }
}
