package com.planner.models

import kotlinx.serialization.Serializable

/**
 * Data classes for API request/response serialization.
 *
 * @Serializable enables kotlinx.serialization to convert these to/from JSON.
 * These are separate from the database models to decouple the API contract
 * from the database schema.
 */

@Serializable
data class CategoryResponse(
    val id: Int,
    val name: String,
    val color: String,
    val order: Int,
    val goals: List<GoalResponse> = emptyList()
)

@Serializable
data class CategoryRequest(
    val name: String,
    val color: String,
    val order: Int = 0
)

@Serializable
data class GoalResponse(
    val id: Int,
    val categoryId: Int,
    val title: String,
    val tag: String?,
    val description: String?,
    val completed: Boolean,
    val createdAt: String,
    val updatedAt: String
)

@Serializable
data class GoalRequest(
    val categoryId: Int,
    val title: String,
    val tag: String? = null,
    val description: String? = null
)

@Serializable
data class GoalUpdateRequest(
    val title: String? = null,
    val tag: String? = null,
    val description: String? = null,
    val completed: Boolean? = null,
    val categoryId: Int? = null
)

@Serializable
data class StatsResponse(
    val total: Int,
    val completed: Int,
    val percent: Int
)
