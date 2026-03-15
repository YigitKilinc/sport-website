package com.sporsite.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "leagues")
public class League {
    @Id
    private String id;
    private String name;
    private String country;
    private String flag;
    private String color;
    private String logoUrl;
}
