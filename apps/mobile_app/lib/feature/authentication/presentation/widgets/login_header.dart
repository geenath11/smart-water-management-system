
import 'package:flutter/material.dart';

import '../../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_text_styles.dart';

class LoginHeader extends StatelessWidget {
  const LoginHeader({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        // University logo
        Container(
          height: 74,
          width: 64,
          decoration: BoxDecoration(
            color: const Color(0xFFEAF4FF),
            borderRadius: BorderRadius.circular(18),
          ),
          child: Stack(
            alignment: Alignment.center,
            children: [
              Icon(
                Icons.water_drop_rounded,
                color: AppColors.primary,
                size: 36,
              ),
              Positioned(
                bottom: 8,
                child: Text(
                  'University logo',
                  style: TextStyle(
                    fontSize: 7,
                    color: Colors.black,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
        ),

        const SizedBox(height: 12),

        // University name
        Text(
          'Royal Institute of Technology',
          textAlign: TextAlign.center,
          style: AppTextStyles.semiBold.copyWith(
            fontSize: 16,
            fontWeight: FontWeight.bold,
            letterSpacing: 1.2,
            color: AppColors.textPrimary,
          ),
        ),

        const SizedBox(height: 5),

        // System name
        Text(
          'SMART WATER MANAGEMENT SYSTEM',
          textAlign: TextAlign.center,
          style: AppTextStyles.regular.copyWith(
            fontSize: 10,
            letterSpacing: 2,
            color: AppColors.textSecondary,
          ),
        ),

        const SizedBox(height: 54),


        Text(
          'Welcome!',
          textAlign: TextAlign.left,
          style: AppTextStyles.semiBold.copyWith(
            fontSize: 28,
            fontWeight: FontWeight.bold,
            color: AppColors.textPrimary,
          ),
        ),

        const SizedBox(height: 8),

        Text(
          'Sign in to access your water management dashboard.',
          textAlign: TextAlign.center,
          style: AppTextStyles.regular.copyWith(
            fontSize: 14,
            height: 1.5,
            color: AppColors.textSecondary,
          ),
        ),
      ],
    );
  }
}
